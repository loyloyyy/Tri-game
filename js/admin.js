// TRI admin dashboard: generate access codes, see how many accounts each code has,
// and look after codes and players. Only accounts listed in the "admins" table can use
// these functions; the database checks that on every call (see supabase/accounts.sql).
import { BOARD } from './config.js';

const app = document.getElementById('app');
const SKEY = 'tri.admin.session';
const base = BOARD.url.replace(/\/+$/, '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SG = { timeZone: 'Asia/Singapore' };
const day = t => t ? new Date(t).toLocaleDateString('en-SG', { ...SG, day: 'numeric', month: 'short', year: 'numeric' }) : '\u2014';
// Access ends at midnight after the last day: show the last full day.
const lastDay = t => t ? day(new Date(t).getTime() - 1000) : '\u2014';
const when = t => t ? new Date(t).toLocaleString('en-SG', { ...SG, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '\u2014';
const todaySG = () => new Date().toLocaleDateString('en-CA', SG);

const ERR = {
  TRI_NOT_ADMIN: 'This account isn\u2019t an admin.', TRI_SHORT_PASSWORD: 'Passwords need at least 8 characters.',
  TRI_NO_PLAYER: 'No player has that username.', TRI_COUNT: 'Make between 1 and 100 codes at a time.', TRI_BAD_CODE: 'That code wasn\u2019t found.'
};

// ---------- session ----------
let sess = null;
const store = () => localStorage.getItem(SKEY) ? localStorage : sessionStorage;
function load() { for (const s of [sessionStorage, localStorage]) { try { const v = JSON.parse(s.getItem(SKEY)); if (v?.refresh) return v; } catch (e) { } } return null; }
function save(j, keep) { const v = { token: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, email: j.user?.email || sess?.email }; localStorage.removeItem(SKEY); sessionStorage.removeItem(SKEY); (keep ? localStorage : sessionStorage).setItem(SKEY, JSON.stringify(v)); return v; }
function clear() { localStorage.removeItem(SKEY); sessionStorage.removeItem(SKEY); sess = null; }

async function http(path, opts = {}, token) {
  const r = await fetch(base + path, { ...opts, headers: { apikey: BOARD.key, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) } });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { }
  if (!r.ok) { const m = (j && (j.message || j.msg || j.error_description)) || 'Error ' + r.status; const tag = Object.keys(ERR).find(k => m.includes(k)); const e = new Error(tag ? ERR[tag] : m); e.status = r.status; throw e; }
  return j;
}
async function token() {
  if (!sess) sess = load();
  if (!sess) throw new Error('Please sign in.');
  if (sess.exp > Date.now() + 60000) return sess.token;
  const keep = store() === localStorage;
  sess = save(await http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: sess.refresh }) }), keep);
  return sess.token;
}
const rpc = async (fn, args = {}) => http('/rest/v1/rpc/' + fn, { method: 'POST', body: JSON.stringify(args) }, await token());

// ---------- sign in ----------
function signInPage(msg) {
  document.getElementById('out').hidden = true; document.getElementById('who').textContent = '';
  app.innerHTML = `<div class="card signin"><h1>Admin sign in</h1><p class="lede">For the TRI team only. Players sign in inside the game.</p>
    <form id="f" class="grid"><div><label for="em">Email</label><input id="em" type="email" autocomplete="username" required></div>
    <div><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required></div>
    <label style="display:flex;gap:8px;font-weight:500"><input type="checkbox" id="keep" style="width:auto"> Keep me signed in on this computer</label>
    ${msg ? `<p class="err" role="alert">${esc(msg)}</p>` : '<p class="err" role="alert" id="e" hidden></p>'}
    <button class="btn" id="go">Sign in</button></form></div>`;
  const f = document.getElementById('f');
  f.addEventListener('submit', async e => {
    e.preventDefault(); const go = document.getElementById('go'); go.disabled = true;
    try {
      sess = save(await http('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: document.getElementById('em').value.trim(), password: document.getElementById('pw').value }) }), document.getElementById('keep').checked);
      await start();
    } catch (x) { signInPage(x.status === 400 ? 'That email and password don\u2019t match.' : x.message); }
  });
  document.getElementById('em').focus();
}

async function start() {
  try {
    if (!(await rpc('tri_is_admin'))) { clear(); return signInPage('This account isn\u2019t an admin. Ask for an admin invite.'); }
  } catch (e) { clear(); return signInPage(e.message === 'Please sign in.' ? '' : e.message); }
  document.getElementById('who').textContent = sess?.email || '';
  const out = document.getElementById('out'); out.hidden = false;
  out.onclick = async () => { try { await http('/auth/v1/logout', { method: 'POST' }, sess?.token); } catch (e) { } clear(); signInPage(); };
  render();
}

// ---------- dashboard ----------
let codes = [], filter = '', flash = null;
const stateLabel = { unused: 'Not used yet', active: 'Active', full: 'Full', expired: 'Expired', suspended: 'Suspended' };

async function render() {
  try { codes = await rpc('admin_codes'); } catch (e) { app.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
  const count = s => codes.filter(c => c.state === s).length;
  const accounts = codes.reduce((n, c) => n + c.used, 0);
  app.innerHTML = `
    <h1>Access codes</h1>
    <p class="lede">Generate codes for a licence, then track how many accounts each code has. Each code allows up to its cap of accounts and lasts 60 days from its first use; it must be first used before the end of the term.</p>
    ${flash ? `<p class="${flash.bad ? 'err' : 'ok'}" role="status">${esc(flash.text)}</p>` : ''}
    <div class="tiles">
      <div class="tile"><b>${codes.length}</b><span>codes</span></div>
      <div class="tile"><b>${count('active') + count('full')}</b><span>in use now</span></div>
      <div class="tile"><b>${count('unused')}</b><span>not used yet</span></div>
      <div class="tile"><b>${accounts}</b><span>player accounts</span></div>
      <div class="tile"><b>${count('expired')}</b><span>expired</span></div>
    </div>

    <section class="card"><h2>Generate codes</h2>
      <form id="mk"><div class="grid">
        <div style="grid-column:span 2"><label for="lic">Customer (licensee)</label><input id="lic" required placeholder="e.g. Acme Pte Ltd"></div>
        <div><label for="typ">Licence type</label><select id="typ"><option value="company">Company</option><option value="training">Training Provider</option><option value="internal">Internal / demo</option></select></div>
        <div><label for="kind">Code type</label><select id="kind"><option value="course">Course code</option><option value="preview">Preview login (for testing)</option></select></div>
        <div><label for="start">Start date</label><input id="start" type="date" value="${todaySG()}" required></div>
        <div><label for="n">How many codes</label><input id="n" type="number" min="1" max="100" value="10" required></div>
        <div><label for="cap">Accounts per code</label><input id="cap" type="number" min="1" max="1000" value="40" required></div>
        <div style="grid-column:span 2"><label for="note">Note (optional)</label><input id="note" placeholder="e.g. invoice number, course date"></div>
      </div>
      <p class="fine">The term runs three calendar months from the start date. Course codes start their 60 days when the first player registers. A preview login doesn\u2019t start the 60 days: it works until the end of the term, so customers can test without using up a course code.</p>
      <div class="acts"><button class="btn" id="mkgo">Generate codes</button></div></form>
      <div id="made"></div>
    </section>

    <section class="card"><h2>All codes</h2>
      <div class="tools"><input id="q" type="search" placeholder="Search customer, code or note" value="${esc(filter)}" aria-label="Search codes">
        <button class="btn ghost sm" id="csv">Download all as CSV</button><button class="btn ghost sm" id="rep">Customer usage report (CSV)</button><button class="btn ghost sm" id="re">Refresh</button></div>
      <div class="scroll"><table><thead><tr><th>Code</th><th>Customer</th><th>Status</th><th>Accounts</th><th>First used</th><th>Access ends</th><th>First use by</th><th>Logins</th><th>Last login</th><th></th></tr></thead>
      <tbody id="rows"></tbody></table></div>
      <p class="fine">Usage report: for each customer, how many places are used on each code. It lists no usernames, as the licence agreement promises.</p>
    </section>`;
  flash = null;
  rows();
  document.getElementById('q').addEventListener('input', e => { filter = e.target.value; rows(); });
  document.getElementById('re').onclick = render;
  document.getElementById('csv').onclick = () => download('tri-codes.csv', [['Code', 'Customer', 'Licence type', 'Code type', 'Status', 'Accounts', 'Cap', 'First used', 'Access ends (last day)', 'First use by', 'Logins', 'Last login', 'Note', 'Replaced by'],
    ...codes.map(c => [c.code, c.licensee, c.licence_type, c.kind, stateLabel[c.state] || c.state, c.used, c.cap, day(c.activated_at), lastDay(c.expires_at), lastDay(c.use_by), c.logins, when(c.last_login), c.note, c.replaced_by || ''])]);
  document.getElementById('rep').onclick = () => download('tri-usage-report.csv', [['Customer', 'Code', 'Status', 'Places used', 'Places', 'Access ends (last day)'],
    ...[...codes].sort((a, b) => a.licensee.localeCompare(b.licensee)).map(c => [c.licensee, c.code, stateLabel[c.state] || c.state, c.used, c.cap, lastDay(c.expires_at || (c.state === 'unused' ? null : c.use_by))])]);
  document.getElementById('mk').addEventListener('submit', async e => {
    e.preventDefault(); const b = document.getElementById('mkgo'); b.disabled = true; b.textContent = 'Generating\u2026';
    const v = id => document.getElementById(id).value;
    try {
      const made = await rpc('admin_create_codes', { p_licensee: v('lic').trim(), p_licence_type: v('typ'), p_count: +v('n'), p_cap: +v('cap'), p_start: v('start'), p_kind: v('kind'), p_note: v('note').trim() });
      const list = made.map(c => c.code).join('\n');
      await render();
      document.getElementById('made').innerHTML = `<p class="ok" role="status">${made.length} code${made.length === 1 ? '' : 's'} made for ${esc(made[0].licensee)}. First use by ${lastDay(made[0].use_by)}.</p>
        <div class="newcodes" id="nc">${esc(list)}</div><div class="acts"><button class="btn sm" id="copy">Copy codes</button><button class="btn ghost sm" id="dl">Download these codes</button></div>`;
      document.getElementById('copy').onclick = async () => { try { await navigator.clipboard.writeText(list); document.getElementById('copy').textContent = 'Copied'; } catch (x) { } };
      document.getElementById('dl').onclick = () => download(`tri-codes-${made[0].licensee.replace(/\W+/g, '-').toLowerCase()}.csv`, [['Code', 'Customer', 'Accounts per code', 'First use by'], ...made.map(c => [c.code, c.licensee, c.cap, lastDay(c.use_by)])]);
      document.getElementById('made').scrollIntoView({ block: 'nearest' });
    } catch (x) { b.disabled = false; b.textContent = 'Generate codes'; alert(x.message); }
  });
}

function rows() {
  const q = filter.trim().toLowerCase();
  const list = codes.filter(c => !q || [c.code, c.licensee, c.note].some(x => String(x).toLowerCase().includes(q)));
  document.getElementById('rows').innerHTML = list.length ? list.map(c => `<tr>
    <td class="code">${esc(c.code)}${c.kind === 'preview' ? ' <span class="badge b-unused">Preview</span>' : ''}</td>
    <td>${esc(c.licensee)}<div class="fine">${esc({ company: 'Company', training: 'Training Provider', internal: 'Internal' }[c.licence_type] || c.licence_type)}${c.note ? ' \u00b7 ' + esc(c.note) : ''}${c.replaced_by ? ' \u00b7 replaced by ' + esc(c.replaced_by) : ''}</div></td>
    <td><span class="badge b-${esc(c.state)}">${esc(stateLabel[c.state] || c.state)}</span></td>
    <td style="white-space:nowrap">${c.used} / ${c.cap}<span class="bar"><i style="width:${Math.min(100, c.used / c.cap * 100)}%"></i></span></td>
    <td>${day(c.activated_at)}</td><td>${c.kind === 'preview' ? lastDay(c.use_by) : lastDay(c.expires_at)}</td><td>${c.kind === 'preview' ? '\u2014' : lastDay(c.use_by)}</td>
    <td>${c.logins}</td><td>${when(c.last_login)}</td>
    <td><div class="rowacts"><button class="btn ghost sm" data-acc="${c.id}">Accounts</button><button class="btn ghost sm" data-more="${c.id}">More</button></div></td>
  </tr>`).join('') : `<tr><td colspan="10">${codes.length ? 'No codes match.' : 'No codes yet. Generate some above.'}</td></tr>`;
  document.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => accounts(codes.find(c => c.id === b.dataset.acc)));
  document.querySelectorAll('[data-more]').forEach(b => b.onclick = () => more(codes.find(c => c.id === b.dataset.more)));
}

function modal(html) {
  const d = document.createElement('dialog'); d.innerHTML = `<div class="in">${html}<div class="acts"><button class="btn ghost" data-close>Close</button></div></div>`;
  document.body.append(d); d.showModal();
  d.addEventListener('close', () => d.remove());
  d.querySelector('[data-close]').onclick = () => d.close();
  return d;
}

async function accounts(c) {
  const d = modal(`<h2>Accounts on ${esc(c.code)}</h2><p class="fine">${esc(c.licensee)} \u00b7 ${c.used} of ${c.cap} places used</p><div id="al">Loading\u2026</div>`);
  const list = await rpc('admin_code_accounts', { p_code_id: c.id }).catch(e => { d.querySelector('#al').innerHTML = `<p class="err">${esc(e.message)}</p>`; return null; });
  if (!list) return;
  d.querySelector('#al').innerHTML = list.length ? `<div class="scroll"><table><thead><tr><th>Username</th><th>Created</th><th>Logins</th><th>Last login</th><th></th></tr></thead><tbody>${list.map(a => `<tr><td><b>${esc(a.username)}</b></td><td>${when(a.created_at)}</td><td>${a.logins}</td><td>${when(a.last_login)}</td>
    <td><div class="rowacts"><button class="btn ghost sm" data-pw="${esc(a.username)}">Reset password</button><button class="btn danger sm" data-del="${esc(a.username)}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>` : '<p>No accounts yet.</p>';
  d.querySelectorAll('[data-pw]').forEach(b => b.onclick = async () => {
    const pw = prompt(`New password for ${b.dataset.pw} (at least 8 characters). Tell the player this password; they can keep using it.`);
    if (!pw) return;
    try { await rpc('admin_reset_password', { p_username: b.dataset.pw, p_password: pw }); alert(`Password changed for ${b.dataset.pw}.`); } catch (e) { alert(e.message); }
  });
  d.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (!confirm(`Delete the account ${b.dataset.del}? Their progress is deleted and their place on the code is freed. This can\u2019t be undone.`)) return;
    try { await rpc('admin_delete_account', { p_username: b.dataset.del }); d.close(); flash = { text: `Deleted ${b.dataset.del}.` }; render(); } catch (e) { alert(e.message); }
  });
}

function more(c) {
  const d = modal(`<h2>${esc(c.code)}</h2><p class="fine">${esc(c.licensee)} \u00b7 ${esc(stateLabel[c.state] || c.state)} \u00b7 ${c.used} of ${c.cap} accounts</p>
    <div class="acts" style="flex-direction:column;align-items:flex-start">
      <div><button class="btn ghost sm" data-a="suspend">${c.state === 'suspended' ? 'Resume code' : 'Suspend code'}</button> <span class="fine">${c.state === 'suspended' ? 'Players on this code can play again.' : 'Stops everyone on this code from playing, and stops new accounts, until you resume it.'}</span></div>
      <div><button class="btn ghost sm" data-a="replace">Replace code</button> <span class="fine">For a code that was shared too widely: makes a new code with the same end date and cap, moves the accounts to it, and stops the old code.</span></div>
      <div><button class="btn ghost sm" data-a="extend">Add days</button> <span class="fine">Extends the access end date and the first-use date, for example after a fault on our side.</span></div>
      <div><button class="btn danger sm" data-a="delete">Delete code</button> <span class="fine">Deletes the code and every account and save on it. Use for test and preview codes.</span></div>
    </div>`);
  d.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
    try {
      if (b.dataset.a === 'suspend') { await rpc('admin_suspend', { p_code_id: c.id, p_suspended: c.state !== 'suspended' }); flash = { text: `${c.code} ${c.state === 'suspended' ? 'resumed' : 'suspended'}.` }; }
      if (b.dataset.a === 'replace') { if (!confirm(`Replace ${c.code}? The old code stops working straight away. Existing players keep their accounts and sign in as before.`)) return; const n = await rpc('admin_replace', { p_code_id: c.id }); flash = { text: `${c.code} replaced by ${n}. Send the new code to the customer.` }; }
      if (b.dataset.a === 'extend') { const n = parseInt(prompt('How many days to add?', '7'), 10); if (!(n > 0 && n <= 365)) return; await rpc('admin_extend', { p_code_id: c.id, p_days: n }); flash = { text: `Added ${n} days to ${c.code}.` }; }
      if (b.dataset.a === 'delete') { if (!confirm(`Delete ${c.code} and all ${c.used} account${c.used === 1 ? '' : 's'} on it? This can\u2019t be undone.`)) return; await rpc('admin_delete_code', { p_code_id: c.id }); flash = { text: `Deleted ${c.code}.` }; }
      d.close(); render();
    } catch (e) { alert(e.message); }
  });
}

function download(name, rows) {
  const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

sess = load();
if (sess) start(); else signInPage();
