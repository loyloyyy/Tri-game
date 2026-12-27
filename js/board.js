// The public team board for the standalone website and the phone app (outside claude.ai).
// Scores are kept in a Supabase table. Each player profile on a device is signed in
// anonymously in the background, so nobody needs an account, and the database's
// row-level security lets a player change only their own row. See BOARD-SETUP.md.
import { BOARD } from './config.js';
import { EDITION } from './edition.js';

// Off in the developer edition, so testing never puts players on the public board.
// Also off in test runs (?test), so automated checks never add bots to the public board.
const on = () => EDITION !== 'dev' && !/[?&]test\b/.test(location.search) && !!(BOARD.url && BOARD.key);
const KEY = 'tri.board';
const base = () => BOARD.url.replace(/\/+$/, '');
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const write = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };

async function call(path, opts = {}, token) {
  const r = await fetch(base() + path, { ...opts, headers: { apikey: BOARD.key, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(opts.headers || {}) } });
  if (!r.ok) throw new Error(`Board ${r.status}`);
  return r.status === 204 ? null : r.json().catch(() => null);
}

// A session for one player profile: created anonymously on first use, refreshed when it expires.
async function session(profileId) {
  const all = read(), s = all[profileId];
  if (s && s.exp > Date.now() + 60000) return s;
  let j;
  if (s?.refresh) { try { j = await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: s.refresh }) }); } catch (e) { j = null; } }
  if (!j) j = await call('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ data: {} }) });
  const next = { token: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: j.user?.id || s?.uid };
  all[profileId] = next; write(all);
  return next;
}

let pending = {};
export const board = {
  enabled: on,
  // Put this player's latest scores on the board (only the fields the board shows).
  async push(profileId, sum) {
    if (!on()) return;
    clearTimeout(pending[profileId]);
    pending[profileId] = setTimeout(async () => {
      try {
        const s = await session(profileId);
        const row = { user_id: s.uid, name: String(sum.name || 'Player').slice(0, 24), look: sum.look || {}, type: sum.type?.name || 'Newcomer', scenarios: sum.scenarios | 0, pct: sum.pct | 0, stars: sum.stars | 0, notes: sum.notes | 0, chapters: sum.chapters | 0, updated: new Date().toISOString() };
        await call('/rest/v1/board?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(row) }, s.token);
      } catch (e) { console.warn('Team board: could not save', e.message); }
    }, 1500);
  },
  // Take this player off the board.
  async remove(profileId) {
    if (!on()) return;
    try { const s = await session(profileId); await call('/rest/v1/board?user_id=eq.' + s.uid, { method: 'DELETE' }, s.token); } catch (e) { console.warn('Team board: could not remove', e.message); }
  },
  // Everyone on the board, newest first; refreshes every 20 seconds while the page is open.
  watch(cb) {
    if (!on()) return () => { };
    let stop = false;
    const mine = new Set(Object.values(read()).map(s => s.uid));
    const load = async () => {
      try {
        const rows = await call('/rest/v1/board?select=user_id,name,look,type,scenarios,pct,stars,notes,chapters,updated&order=updated.desc&limit=300');
        if (!stop) cb(rows.map(r => ({ ...r, type: { name: r.type }, mine: mine.has(r.user_id) })));
      } catch (e) { if (!stop) cb(null); }
    };
    load(); const t = setInterval(load, 20000);
    return () => { stop = true; clearInterval(t); };
  }
};
