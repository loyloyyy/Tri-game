// The team board for the licensed game. Each player's scores are kept in the Supabase
// table "board". The database shows each player only the classmates on their own
// access code, and lets a player change only their own row (see supabase/accounts.sql).
import { account, accountsOn } from './account.js';

const on = () => accountsOn();
let pending = null;

export const board = {
  enabled: on,
  // Put this player's latest scores on the board (only the fields the board shows).
  async push(_id, sum) {
    if (!on() || !account.uid) return;
    clearTimeout(pending);
    pending = setTimeout(async () => {
      try {
        const row = { user_id: account.uid, name: String(sum.name || 'Player').slice(0, 24), look: sum.look || {}, type: sum.type?.name || 'Newcomer', scenarios: sum.scenarios | 0, pct: sum.pct | 0, stars: sum.stars | 0, notes: sum.notes | 0, chapters: sum.chapters | 0, updated: new Date().toISOString() };
        await account.call('/rest/v1/board?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(row) }, await account.token());
      } catch (e) { console.warn('Team board: could not save', e.message); }
    }, 1500);
  },
  // Take this player off the board.
  async remove() {
    if (!on() || !account.uid) return;
    clearTimeout(pending);
    try { await account.call('/rest/v1/board?user_id=eq.' + account.uid, { method: 'DELETE' }, await account.token()); } catch (e) { console.warn('Team board: could not remove', e.message); }
  },
  // Everyone in this player's class, newest first; refreshes every 20 seconds while open.
  watch(cb) {
    if (!on()) return () => { };
    let stop = false;
    const load = async () => {
      try {
        const rows = await account.call('/rest/v1/board?select=user_id,name,look,type,scenarios,pct,stars,notes,chapters,updated&order=updated.desc&limit=300', {}, await account.token());
        if (!stop) cb(rows.map(r => ({ ...r, type: { name: r.type }, mine: r.user_id === account.uid })));
      } catch (e) { if (!stop) cb(null); }
    };
    load(); const t = setInterval(load, 20000);
    return () => { stop = true; clearInterval(t); };
  }
};
