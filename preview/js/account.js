// Player accounts for the licensed game: register with an access code, sign in with a
// username and password. All the rules (40 accounts per code, 60 days from first use,
// suspended codes) are enforced by the database; see supabase/accounts.sql.
import { BOARD, ACCOUNTS } from './config.js';
import { EDITION } from './edition.js';

const base = () => BOARD.url.replace(/\/+$/, '');
const SKEY = 'tri.session';
// Off in the developer edition and in automated test runs (unless a test asks for accounts).
export const accountsOn = () => !!(BOARD.url && BOARD.key && ACCOUNTS?.required) && EDITION !== 'dev'
  && (!/[?&]test\b/.test(location.search) || /[?&]accounts\b/.test(location.search));

const emailFor = u => `${u}@${ACCOUNTS.domain}`;
export const cleanUsername = u => String(u || '').trim().toLowerCase();

export class AccountError extends Error { constructor(code, msg) { super(msg); this.code = code; } }

async function call(path, opts = {}, token) {
  let r;
  try {
    r = await fetch(base() + path, { ...opts, headers: { apikey: BOARD.key, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(opts.headers || {}) } });
  } catch (e) { throw new AccountError('offline', 'Can\u2019t reach the TRI server. Check your internet connection and try again.'); }
  const text = await r.text();
  let j = null; try { j = text ? JSON.parse(text) : null; } catch (e) { j = null; }
  if (!r.ok) { const e = new AccountError('http', (j && (j.msg || j.message || j.error_description || j.error)) || `Error ${r.status}`); e.status = r.status; e.body = j; throw e; }
  return j;
}

// ---------- the saved session ----------
function readSession() {
  for (const s of [localStorage, sessionStorage]) { try { const v = JSON.parse(s.getItem(SKEY)); if (v?.refresh) return { ...v, remember: s === localStorage }; } catch (e) { } }
  return null;
}
function writeSession(j, remember) {
  const v = { token: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: j.user?.id };
  try { localStorage.removeItem(SKEY); sessionStorage.removeItem(SKEY); (remember ? localStorage : sessionStorage).setItem(SKEY, JSON.stringify(v)); } catch (e) { }
  return v;
}
function clearSession() { try { localStorage.removeItem(SKEY); sessionStorage.removeItem(SKEY); } catch (e) { } }

let sess = null;
async function token() {
  if (!sess) sess = readSession();
  if (!sess) throw new AccountError('signed_out', 'Please sign in again.');
  if (sess.exp > Date.now() + 60000) return sess.token;
  try {
    const j = await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: sess.refresh }) });
    sess = { ...writeSession(j, sess.remember), remember: sess.remember };
    return sess.token;
  } catch (e) {
    if (e.code === 'offline') throw e;
    clearSession(); sess = null;
    throw new AccountError('signed_out', 'Your sign-in has ended. Please sign in again.');
  }
}

const rpc = async (fn, args = {}, auth = true) => call('/rest/v1/rpc/' + fn, { method: 'POST', body: JSON.stringify(args) }, auth ? await token() : null);

// Plain-language reasons a code or account can't be used.
export const STATE_TEXT = {
  unknown: 'That access code wasn\u2019t recognised. Check it with your course organiser.',
  full: 'This access code has reached its limit of accounts. Ask your course organiser for another code.',
  expired: 'This access code has expired. Ask your course organiser if you need more time.',
  suspended: 'This access code is paused. Please contact your course organiser.',
  no_account: 'This sign-in isn\u2019t a player account.'
};
const SIGNUP_ERRORS = {
  TRI_BAD_CODE: STATE_TEXT.unknown, TRI_FULL: STATE_TEXT.full, TRI_EXPIRED: STATE_TEXT.expired, TRI_SUSPENDED: STATE_TEXT.suspended,
  TRI_TAKEN: 'That username is taken. Try another one.',
  TRI_BAD_USERNAME: 'Usernames are 3 to 20 letters or numbers, and may include . _ or -.',
  TRI_NRIC_USERNAME: 'That looks like an NRIC or FIN number. Please choose a different username.'
};

export const account = {
  uid: null, username: null, state: null, expiresAt: null, preview: false,

  hasSession() { return !!readSession(); },
  remembered() { return !!readSession()?.remember; },

  // Before registering: is the code usable, and how many places are left?
  checkCode: code => rpc('tri_check_code', { p_code: code }, false),
  usernameFree: u => rpc('tri_username_free', { p_username: cleanUsername(u) }, false),

  async register({ username, password, code, remember }) {
    const u = cleanUsername(username);
    try {
      const j = await call('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email: emailFor(u), password, data: { username: u, access_code: code.trim() } }) });
      if (!j?.access_token) throw new AccountError('setup', 'Accounts are not set up yet: email confirmation is still switched on in Supabase.');
      sess = { ...writeSession(j, remember), remember };
    } catch (e) {
      if (e instanceof AccountError && e.code !== 'http') throw e;
      // The database refused the account: find out why, in words a player understands.
      const m = String(e.message || '') + JSON.stringify(e.body || '');
      const tag = Object.keys(SIGNUP_ERRORS).find(k => m.includes(k));
      if (tag) throw new AccountError(tag, SIGNUP_ERRORS[tag]);
      if (/already registered|already exists/i.test(m)) throw new AccountError('TRI_TAKEN', SIGNUP_ERRORS.TRI_TAKEN);
      if (/password/i.test(m)) throw new AccountError('password', 'Please choose a longer password (at least 8 characters).');
      if (e.status === 429) throw new AccountError('busy', 'Lots of people are signing up right now. Wait a minute and try again.');
      const c = await this.checkCode(code).catch(() => null);
      if (c && !c.ok) throw new AccountError(c.state, STATE_TEXT[c.state] || STATE_TEXT.unknown);
      if (!(await this.usernameFree(u).catch(() => true))) throw new AccountError('TRI_TAKEN', SIGNUP_ERRORS.TRI_TAKEN);
      throw new AccountError('unknown', 'Your account couldn\u2019t be created. Please try again, or ask your course organiser.');
    }
    return this.start();
  },

  async signIn(username, password, remember) {
    try {
      const j = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: emailFor(cleanUsername(username)), password }) });
      sess = { ...writeSession(j, remember), remember };
    } catch (e) {
      if (e.code === 'offline') throw e;
      if (e.status === 429) throw new AccountError('busy', 'Too many tries. Wait a minute and try again.');
      throw new AccountError('bad_login', 'That username and password don\u2019t match. Check them and try again.');
    }
    return this.start();
  },

  // After signing in (or reopening the game): may this account play?
  async start() {
    const r = await rpc('tri_start_session');
    this.uid = sess?.uid || readSession()?.uid; this.username = r.username || null; this.state = r.state; this.expiresAt = r.expires_at || null; this.preview = !!r.preview;
    return r;
  },

  async signOut() {
    const t = sess?.token || readSession()?.token;
    clearSession(); sess = null; this.uid = this.username = this.state = this.expiresAt = null;
    if (t) { try { await call('/auth/v1/logout', { method: 'POST' }, t); } catch (e) { } }
  },

  async loadSave() {
    const rows = await call('/rest/v1/saves?select=data&user_id=eq.' + encodeURIComponent(this.uid), {}, await token());
    return rows?.[0]?.data || null;
  },
  async writeSave(data) {
    await call('/rest/v1/saves?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: this.uid, data, updated_at: new Date().toISOString() }) }, await token());
  },

  // For the team board and the admin dashboard.
  token, call, rpc
};
