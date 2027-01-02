// Storage for TRI. Two backends behind one interface:
//  - local: several player profiles on this device (localStorage)
//  - cloud: the signed-in Claude account, saved to the artifact database (shared leaderboard)
// A future mobile app swaps "cloud" for its own auth + API (see README).

const KEY = 'tri.v1';
const listeners = new Set();

function lsRead() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.profiles) return d; } catch (e) { }
  return { profiles: {}, current: null };
}
function lsWrite(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }

export const RANKS = ['Employee', 'Trusted Buddy', 'Team Go-To', 'Acting Team Lead', 'TRI Award winner'];
// Each chapter's current moments, set by main.js. Older saves can hold moments that were
// later removed from the game; those don't count towards progress or scores.
export const CORES = {};
// Best possible Trust/Respect/Inclusion for each moment ('ch1:ben' -> {t, r, i}), set by main.js.
export const FXMAX = {};
// A 0-100 level for each of Trust, Respect and Inclusion, and a word for it.
export function levelWord(p) { return p == null ? 'Not started' : p >= 90 ? 'Excellent' : p >= 70 ? 'Strong' : p >= 40 ? 'Good' : 'Building'; }

// Play-style types, worked out from how you answer.
export const TYPES = {
  newcomer: { name: 'Newcomer', text: 'Play a few moments to discover your style.',
    how: 'Everyone starts here. Your style appears after your first 4 answers.',
    tip: 'Just play. There\u2019s no wrong way to start.' },
  empath: { name: 'The Empath', text: 'You read people well, and usually get it right the first time.',
    how: 'At least 8 in 10 of your answers are the best choice on the first try.',
    tip: 'Keep listening first. Share what you know so others learn it too.' },
  anchor: { name: 'The Anchor', text: 'People know they can rely on you. You follow through.',
    how: 'Your strongest bar is Trust. You keep promises and check back afterwards.',
    tip: 'Make sure people can still ask you for help when you\u2019re busy.' },
  guardian: { name: 'The Guardian', text: 'You protect people\u2019s dignity, choices and privacy.',
    how: 'Your strongest bar is Respect. You ask before helping and keep personal details private.',
    tip: 'Remember to also invite people in, not just protect them.' },
  connector: { name: 'The Connector', text: 'You make sure nobody is left out.',
    how: 'Your strongest bar is Inclusion. You plan things so everyone can take part.',
    tip: 'Check that people really want to join in, and make saying no easy.' },
  helper: { name: 'The Over-helper', text: 'You care a lot, but take on too much. Teach, then step back.',
    how: 'Your energy has dropped below 60, usually from choices that did too much for others.',
    tip: 'Ask "Would you like help?" first, and help people do things their own way.' },
  explorer: { name: 'The Explorer', text: 'You learn by trying things, and you get better each time.',
    how: 'Fewer than half of your answers are the best choice on the first try.',
    tip: 'Read the field notes and replay moments. Your best score is kept.' }
};
// The order the styles are explained in.
export const TYPE_ORDER = ['empath', 'anchor', 'guardian', 'connector', 'explorer', 'helper', 'newcomer'];
export function playType(save, tri, energy) {
  const all = Object.values(allAnswers(save)).flat();
  if (all.length < 4) return { id: 'newcomer', ...TYPES.newcomer, first: null };
  const first = all.filter(Boolean).length / all.length;
  let id;
  if (energy < 60) id = 'helper';
  else if (first >= 0.8) id = 'empath';
  else if (first < 0.5) id = 'explorer';
  else id = tri.r >= tri.t && tri.r >= tri.i ? 'guardian' : tri.t >= tri.i ? 'anchor' : 'connector';
  return { id, ...TYPES[id], first: Math.round(first * 100) };
}

// Energy: a meter saved with the player (save.en = { v, zeroAt }).
// A weak answer (under half the best score) costs energy, a best answer gives a little back.
// At 0, quests pause until a 10-minute break refills part of it.
export const ENERGY = { weak: -10, best: 3, refill: 30, waitMs: 10 * 60 * 1000 };
function legacyEnergy(save) {
  let e = 100;
  for (const k of Object.keys(save)) if (/^ch\d+$/.test(k) && save[k]) for (const d of Object.values(save[k].done || {})) e += d.fx?.e || 0;
  return Math.max(0, Math.min(100, e));
}
export function energyNow(save, now = Date.now()) {
  const e = save.en;
  if (!e) return legacyEnergy(save);
  if (e.v <= 0 && e.zeroAt && now - e.zeroAt >= ENERGY.waitMs) return ENERGY.refill;
  return Math.max(0, Math.min(100, e.v));
}
// Milliseconds until energy refills, or 0 if the player has energy.
export function energyWait(save, now = Date.now()) {
  const e = save.en;
  if (!e || e.v > 0 || !e.zeroAt) return 0;
  return Math.max(0, ENERGY.waitMs - (now - e.zeroAt));
}
export function spendEnergy(save, delta, now = Date.now()) {
  if (delta > 0 && energyWait(save, now) > 0) return 0; // only the break refills an empty meter
  const v = Math.max(0, Math.min(100, energyNow(save, now) + delta));
  const stillEmpty = v <= 0 && save.en && save.en.v <= 0 && save.en.zeroAt && now - save.en.zeroAt < ENERGY.waitMs;
  save.en = { v, zeroAt: v <= 0 ? (stillEmpty ? save.en.zeroAt : now) : null };
  return v;
}

import { board } from './board.js';
import { account, accountsOn } from './account.js';
export { account, accountsOn };
export { board };

const chKeys = save => Object.keys(save).filter(k => /^ch\d+$/.test(k) && save[k]).sort();

function chSummary(ch, key) {
  let pts = 0, max = 0, n = 0;
  const tri = { t: 0, r: 0, i: 0 }, best = { t: 0, r: 0, i: 0 };
  const core = CORES[key];
  for (const [id, d] of Object.entries(ch.done || {})) {
    if (d.bonus || (core && !core.includes(id))) continue;
    pts += d.pts; max += d.max; n++;
    tri.t += d.fx.t || 0; tri.r += d.fx.r || 0; tri.i += d.fx.i || 0;
    const m = FXMAX[key + ':' + id]; if (m) { best.t += m.t; best.r += m.r; best.i += m.i; }
  }
  const pct = max ? Math.round(Math.max(0, pts) / max * 100) : 0;
  return { pts, max, n, tri, best, pct, stars: ch.complete ? (pct >= 85 ? 3 : pct >= 65 ? 2 : 1) : 0, complete: !!ch.complete, energy: ch.energy ?? 100, features: (ch.features || []).length };
}

// Totals across every chapter the player has started.
export function summary(save) {
  const byCh = {};
  let pts = 0, max = 0, n = 0, chapters = 0, stars = 0, drain = 0;
  const tri = { t: 0, r: 0, i: 0 }, best = { t: 0, r: 0, i: 0 };
  for (const k of chKeys(save)) {
    const c = byCh[k] = chSummary(save[k], k);
    pts += c.pts; max += c.max; n += c.n; stars += c.stars;
    tri.t += c.tri.t; tri.r += c.tri.r; tri.i += c.tri.i;
    best.t += c.best.t; best.r += c.best.r; best.i += c.best.i;
    if (c.complete) chapters++;
    drain += Object.values(save[k].done || {}).reduce((x, d) => x + (d.fx?.e || 0), 0);
  }
  for (const k of ['ch1', 'ch2', 'ch3', 'ch4']) byCh[k] = byCh[k] || chSummary({}, k);
  const pct = max ? Math.round(Math.max(0, pts) / max * 100) : 0;
  const energy = energyNow(save), energyRefill = energyWait(save);
  const type = playType(save, tri, energy);
  const level = {};
  for (const k of ['t', 'r', 'i']) level[k] = best[k] > 0 ? Math.max(0, Math.min(100, Math.round(tri[k] / best[k] * 100))) : null;
  return { name: save.name, look: save.look, rank: RANKS[Math.min(chapters, RANKS.length - 1)], type, level, pct, stars, scenarios: n, tri, energy, energyRefill, notes: (save.notes || []).length, chapters, updated: save.updated || 0, byCh };
}

export function allAnswers(save) {
  return Object.assign({}, ...chKeys(save).map(k => save[k].answers || {}));
}

export const store = {
  mode: 'local', uid: null, db: null, user: null, canEdit: false, cloudSave: null, ready: false, note: '',

  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  emit() { listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }); },

  profiles() { const d = lsRead(); return Object.entries(d.profiles).filter(([id]) => !id.startsWith('acct:')).map(([id, s]) => ({ id, ...s })).sort((a, b) => (b.updated || 0) - (a.updated || 0)); },

  current() {
    if (this.mode === 'cloud') return this.cloudSave;
    if (this.mode === 'account') return this.accSave;
    const d = lsRead(); return d.current && d.profiles[d.current] ? { id: d.current, ...d.profiles[d.current] } : null;
  },

  select(id) { const d = lsRead(); d.current = id; lsWrite(d); this.emit(); },
  // ---------- licensed game: player accounts ----------
  accSave: null, access: null,
  // After a sign-in or registration: load (or start) this account's progress.
  async openAccount(fresh) {
    const r = await account.start();
    this.access = r;
    if (!r.ok) { this.accSave = null; this.emit(); return r; }
    let data = null;
    try { data = await account.loadSave(); } catch (e) { data = null; }
    if (!data) { const d = lsRead(); data = d.profiles['acct:' + account.uid] || null; }
    if (!data && fresh) { data = { v: 1, name: fresh.name, look: fresh.look, notes: [], ch1: null, updated: Date.now(), publicBoard: fresh.publicBoard !== false }; }
    this.accSave = data ? { id: account.uid, ...data } : null;
    if (this.accSave && fresh) await this.save(this.accSave);
    this.emit(); return r;
  },
  async accountSignOut() { await account.signOut(); this.accSave = null; this.access = null; this.emit(); },

  signOut() { if (this.mode === 'account') { this.accountSignOut(); return; } if (this.mode === 'local') { const d = lsRead(); d.current = null; lsWrite(d); this.emit(); } },
  remove(id) { const d = lsRead(); delete d.profiles[id]; if (d.current === id) d.current = null; lsWrite(d); board.remove(id); this.emit(); },

  create(name, look, publicBoard = true) {
    const save = { v: 1, name, look, notes: [], ch1: null, updated: Date.now(), publicBoard };
    if (this.mode === 'account') { this.accSave = { id: account.uid, ...save }; this.save(this.accSave); return this.accSave; }
    if (this.mode === 'cloud') { save.id = this.uid; this.cloudSave = save; this.save(save); return save; }
    const d = lsRead(); const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    d.profiles[id] = save; d.current = id; lsWrite(d);
    if (publicBoard) board.push(id, summary(save));
    this.emit(); return { id, ...save };
  },

  async save(save) {
    save.updated = Date.now();
    const { id, ...data } = save;
    // Always keep a device copy as a backup.
    const d = lsRead();
    if (this.mode === 'account') {
      // A device copy in case the connection drops, then the account copy (every few seconds at most).
      d.profiles['acct:' + account.uid] = data; lsWrite(d);
      this.accSave = save;
      clearTimeout(this._acctT);
      this._acctT = setTimeout(() => account.writeSave(data).then(() => { this.note = ''; }, e => { this.note = 'Saved on this device. It will save to your account when you\u2019re back online.'; this.emit(); }), 1200);
      if (data.publicBoard !== false) board.push(id, summary(data));
      this.emit(); return;
    }
    const localId = this.mode === 'cloud' ? 'cloud' : id;
    d.profiles[localId] = data; if (this.mode !== 'cloud') d.current = id; lsWrite(d);
    // Outside claude.ai: share the scores on the public team board, if the player agreed.
    if (this.mode !== 'cloud' && data.publicBoard === true) board.push(id, summary(data));
    if (this.mode === 'cloud' && this.db) {
      this.cloudSave = save;
      try {
        await this.db.doc('players/' + this.uid).set({ save: JSON.stringify(data), answers: allAnswers(data), updated: save.updated });
        { const { byCh, ...board } = summary(data); await this.db.doc('board/' + this.uid).set(board); }
        this.note = '';
      } catch (e) {
        this.note = 'Saved on this device only. Your access to this page doesn\u2019t allow saving to the shared board.';
      }
    }
    this.emit();
  },

  // Rows for the team board: [{id, ...summary}]
  watchBoard(cb) {
    if (this.mode === 'cloud' && this.db) {
      return this.db.collection('board').onSnapshot(s => cb(s.docs.map(x => ({ id: x.id, ...x.data() }))), () => cb(null));
    }
    if (board.enabled()) return board.watch(cb);
    const rows = this.profiles().filter(p => p.id !== 'cloud').map(p => ({ id: p.id, ...summary(p) }));
    cb(rows); return () => { };
  },

  // Per-question first-try answers for insights (owner and editors only in cloud mode).
  watchAnswers(cb) {
    if (this.mode === 'cloud' && this.db) {
      if (!this.canEdit) { cb(null); return () => { }; }
      return this.db.collection('players').onSnapshot(s => cb(s.docs.map(x => x.data().answers || {})), () => cb(null));
    }
    cb(this.profiles().filter(p => p.id !== 'cloud').map(p => allAnswers(p))); return () => { };
  },

  async setPublic(save, on) {
    save.publicBoard = !!on;
    await this.save(save);
    if (!on) await board.remove(save.id);
    else if (this.mode === 'account') board.push(save.id, summary(save));
  },

  async connect() {
    if (accountsOn()) {
      this.mode = 'account';
      if (account.hasSession()) { try { await this.openAccount(); } catch (e) { this.access = { ok: false, state: e.code === 'offline' ? 'offline' : 'signed_out', message: e.message }; } }
      this.ready = true; this.emit(); return;
    }
    const timeout = new Promise(r => setTimeout(() => r(null), 9000));
    try {
      if (!window.claude?.use) { this.ready = true; this.emit(); return; }
      const [db, user] = await Promise.race([Promise.all([window.claude.use('db'), window.claude.use('user')]), timeout.then(() => [null, null])]);
      if (!db || !user) { this.ready = true; this.emit(); return; }
      const uid = await user.id();
      if (!uid) { this.ready = true; this.emit(); return; }
      this.db = db; this.user = user; this.uid = uid;
      this.canEdit = !!(await user.canEdit().catch(() => false));
      this.isOwner = !!(await user.isOwner().catch(() => false));
      const snap = await db.doc('players/' + uid).get();
      let save = null;
      if (snap.exists) { try { save = JSON.parse(snap.data().save); } catch (e) { save = null; } }
      if (!save) { const d = lsRead(); if (d.profiles.cloud) save = d.profiles.cloud; }
      this.cloudSave = save ? { id: uid, ...save } : null;
      this.mode = 'cloud';
    } catch (e) { console.warn('cloud unavailable', e); }
    this.ready = true; this.emit();
  }
};
