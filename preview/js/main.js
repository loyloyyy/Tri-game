import { store, summary, CORES, FXMAX, levelWord, board, TYPES, TYPE_ORDER } from './store.js';
import { EDITION } from './edition.js';
import { account, STATE_TEXT, cleanUsername } from './account.js';
import { Game } from './game.js';
import { makeSprite, pixelScene, smooth4, playerSpec, DIRS, drawTile, floorSlice } from './art.js';
import { music } from './music.js';
import * as C1 from './ch1.js';
import * as C2 from './ch2.js';
import * as C3 from './ch3.js';
import * as C4 from './ch4.js';
const MODS = { 1: C1, 2: C2, 3: C3, 4: C4 };
Object.assign(CORES, { ch1: C1.CORE, ch2: C2.CORE, ch3: C3.CORE, ch4: C4.CORE });
// Best possible Trust/Respect/Inclusion per moment: the top-scoring answer to each question.
for (const [n, M] of Object.entries(MODS)) for (const [id, sc] of Object.entries(M.SCENES)) {
  const best = { t: 0, r: 0, i: 0 };
  for (const q of sc.nodes || []) if (q.q && !q.free) {
    const opts = q.o.filter(o => !o.abort), pts = o => (o.fx?.t || 0) + (o.fx?.r || 0) + (o.fx?.i || 0);
    const b = opts.reduce((a, o) => pts(o) > pts(a) ? o : a, opts[0]);
    for (const k of ['t', 'r', 'i']) best[k] += b.fx?.[k] || 0;
  }
  FXMAX['ch' + n + ':' + id] = best;
}
const { CAST } = C1;
const TOTAL = C1.CORE.length + C2.CORE.length + C3.CORE.length + C4.CORE.length;

let sceneSrc = null;
// Overall rating out of 5 stars: each chapter earns up to 3 stars, so 12 in total.
const MAX_STARS = 12;
function starRow(stars) {
  const n = Math.round(Math.min(stars, MAX_STARS) / MAX_STARS * 5);
  return `<span class="stars5" role="img" aria-label="${n} of 5 stars">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? 'on' : ''}">\u2605</i>`).join('')}</span>`;
}
const ILLO_IMG = () => `<img class="pix" src="${sceneSrc || (sceneSrc = (settings.pixel ? pixelScene(CAST) : smooth4(pixelScene(CAST))).toDataURL())}" alt="Pixel-art office: colleagues at desks, chatting, and a wheelchair user talking with a coworker" width="224" height="112">`;

const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SKIN = ['#f6dcc5', '#f1d2b3', '#e3b98f', '#d0a07a', '#c99470', '#a8724f', '#8a5a3c', '#6e4a33', '#4e3424'];
const HAIR = ['#1d1a18', '#3a2a1f', '#5a3a26', '#8a5a32', '#c9a06a', '#e8d29a', '#b9b4ad', '#e9e6e1', '#c57b9a', '#9b7fd1', '#2c6a73', '#2f6db0', '#d8432f'];
const STYLES = [['short', 'Short'], ['fringe', 'Fringe'], ['buzz', 'Crop'], ['curly', 'Curly'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['bun', 'Bun'], ['hijab', 'Hijab'], ['bald', 'Bald']];
const TOPS = [['tee', 'T-shirt'], ['collar', 'Collared shirt'], ['hoodie', 'Hoodie'], ['blazer', 'Blazer']];
const SHIRTS = ['#d8432f', '#e2a93b', '#7a9a68', '#2c6a73', '#2f6db0', '#5b7fa3', '#9b7fd1', '#c57b9a', '#f1ede4', '#6f6f6f', '#3a3631'];
const PANTS = ['#3a3a44', '#2f3440', '#5b7fa3', '#2c4a6e', '#7a5a3a', '#6f6f6f', '#d6c9b1', '#14263a'];
const MOBILITY = [['none', 'None'], ['cane', 'White cane'], ['stick', 'Walking stick'], ['chair', 'Wheelchair']];
const EXTRAS = [['glasses', 'Glasses'], ['aid', 'Hearing aids'], ['phones', 'Headphones']];

const CHAPTERS = [
  { n: 1, title: 'Everyday workplace etiquette', text: 'Language, clear instructions, offering help, privacy, and recovering from a slip-up.' },
  { n: 2, title: 'Practical accommodations', text: 'A workshop floor full of accessibility features. Sensory triggers, meetings, clear walkways and events everyone can join.' },
  { n: 3, title: 'Asking difficult questions', text: 'In the cafeteria and on its balcony: awkward questions, a secret, an argument to resolve, and raising concerns the right way.' },
  { n: 4, title: 'Manager-level accommodations', text: 'On the leadership floor: coach three managers through an interview, a stalled request and a handover, then the townhall.' }
];

const FACTS = [
  ['Words', 'Say "person with a disability" or "disabled person". Many Deaf people prefer "Deaf person". Follow the words your colleague uses.'],
  ['Mobility aids', 'Never push, move or lean on a wheelchair, cane or walking frame without being asked. It’s part of the person’s personal space.'],
  ['Guiding', 'Offer your arm to a blind colleague and let them take it. Don’t grab or pull theirs.'],
  ['Directions', 'Say "It’s on the counter to your left", not "over there". Pointing doesn’t help someone who can’t see it.'],
  ['Desks', 'Tell a blind colleague before you move anything on their desk or rearrange furniture.'],
  ['Attention', 'Get a Deaf colleague’s attention with a wave or a light tap, then face them in good light.'],
  ['Pace', 'Don’t finish the sentences of someone who stammers or speaks slowly. Wait, and ask them to repeat if you missed it.'],
  ['Checking', '"Do you understand?" often gets a yes even when someone is unsure. Ask them to show you or tell you the next step instead.'],
  ['Eye contact', 'Little eye contact doesn’t mean someone isn’t listening. Respond to what they said, not how it looked.'],
  ['Praise', 'Praise the work, not the disability. "The count was spot on" beats "You’re so inspiring".'],
  ['Eye level', 'For longer chats with a wheelchair user, sit down so you’re at eye level.'],
  ['Invisible', 'Many disabilities aren’t visible. Offer support without asking for a reason or a diagnosis.'],
  ['Privacy', 'A colleague’s disability is theirs to share. Don’t pass it on, not even in a group chat.'],
  ['Channels', 'Use the channel they prefer. If they asked for texts, text them, even when it’s urgent.'],
  ['Job coaches', 'Speak to your colleague directly, even when a job coach is with them.'],
  ['Slip-ups', 'Said the wrong thing? Apologise briefly, ask what they prefer, and carry on.'],
  ['Shouting', 'Walk over instead of shouting across the room. Sudden noise can startle or distress people.'],
  ['Not a caregiver', 'You’re a colleague, not a caregiver. Teach the job as you would for any new hire, and bring bigger worries to your supervisor.']
];
let factAt = Math.floor(Math.random() * FACTS.length);

let settings = (() => { try { return JSON.parse(localStorage.getItem('tri.settings')) || {}; } catch (e) { return {}; } })();
if (settings.big && !settings.textSize) settings.textSize = 'large';
function applySettings() {
  const b = document.body;
  b.classList.toggle('big', settings.textSize === 'large');
  b.classList.toggle('xbig', settings.textSize === 'xlarge');
  b.classList.toggle('cb', !!settings.cb);
  b.classList.toggle('calm', !!settings.calm);
}
function settingsHTML() {
  const sz = settings.textSize || 'normal';
  return `<div class="setgrid">
    <fieldset class="seg"><legend>Text size</legend>${[['normal', 'Normal'], ['large', 'Large'], ['xlarge', 'Extra large']].map(([v, t]) => `<button type="button" data-size="${v}" aria-pressed="${sz === v}">${t}</button>`).join('')}</fieldset>
    <label class="tog"><input type="checkbox" id="set-cb" ${settings.cb ? 'checked' : ''}> Colour-blind friendly colours and shapes</label>
    <label class="tog"><input type="checkbox" id="set-calm" ${settings.calm ? 'checked' : ''}> Calmer effects (no flashing or zooming)</label>
    <label class="tog"><input type="checkbox" id="set-instant" ${settings.instant ? 'checked' : ''}> Show dialogue instantly (no typing effect)</label>
    <label class="tog"><input type="checkbox" id="set-pixel" ${settings.pixel ? 'checked' : ''}> Retro crisp pixels (off = smoother graphics)</label>
    <label class="tog"><input type="checkbox" id="set-music" ${settings.music !== false ? 'checked' : ''}> Soft background music while playing</label>
    <label class="tog vol" for="set-vol">Music volume <input type="range" id="set-vol" min="0" max="100" step="5" value="${settings.vol ?? 40}"></label>
  </div>`;
}
function bindSettings(root) {
  const on = (id, ev, fn) => root.querySelector('#' + id)?.addEventListener(ev, fn);
  root.querySelectorAll('[data-size]').forEach(b => b.addEventListener('click', () => {
    settings.textSize = b.dataset.size; delete settings.big; saveSettings(); applySettings();
    root.querySelectorAll('[data-size]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));
  on('set-cb', 'change', e => { settings.cb = e.target.checked; saveSettings(); applySettings(); });
  on('set-calm', 'change', e => { settings.calm = e.target.checked; saveSettings(); applySettings(); });
  on('set-instant', 'change', e => { settings.instant = e.target.checked; saveSettings(); });
  on('set-pixel', 'change', e => {
    settings.pixel = e.target.checked; saveSettings(); sceneSrc = null;
    const cv = document.getElementById('cv'); if (cv) { cv.width = settings.pixel ? 240 : 960; cv.height = settings.pixel ? 160 : 640; }
  });
  on('set-music', 'change', e => { settings.music = e.target.checked; saveSettings(); if (!settings.music) music.stop(); else if (isPlay()) music.start((settings.vol ?? 40) / 100); syncMusicBtn(); });
  on('set-vol', 'input', e => { settings.vol = +e.target.value; saveSettings(); music.setVolume(settings.vol / 100); });
}
function syncMusicBtn() { const mb = document.getElementById('musicBtn'); if (mb) { mb.textContent = settings.music !== false ? 'Music on' : 'Music off'; mb.setAttribute('aria-pressed', String(settings.music !== false)); } }
// Explains every play style, with the player's own one highlighted.
function openStyles(mine) {
  const box = document.createElement('div');
  box.className = 'modal on settings-pop styles-pop';
  const rows = [...TYPE_ORDER].sort((a, b) => (b === mine) - (a === mine)).map(id => { const t = TYPES[id]; return `<li class="style${id === mine ? ' mine' : ''}"><h3>${esc(t.name)}${id === mine ? ' <span class="you">You</span>' : ''}</h3><p>${esc(t.text)}</p><p class="how"><b>How you get it:</b> ${esc(t.how)}</p><p class="tip"><b>Tip:</b> ${esc(t.tip)}</p></li>`; }).join('');
  box.innerHTML = `<div class="sheet wide" role="dialog" aria-modal="true" aria-label="Play styles"><header class="dh"><div><p class="kicker">Play styles</p><h2>What your style means</h2></div></header><p>Your style describes how you\u2019ve been playing so far. It changes as you play, and every style has strengths. It isn\u2019t a score.</p><ul class="styles">${rows}</ul><p class="fine">Trust, Respect and Inclusion are the three bars that fill up as you play.</p><div class="acts"><button class="btn" type="button" id="sty-done">Got it</button></div></div>`;
  document.body.appendChild(box);
  const close = () => box.remove();
  box.querySelector('#sty-done').addEventListener('click', close);
  box.addEventListener('click', e => { if (e.target === box) close(); });
  box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  box.querySelector('#sty-done').focus({ preventScroll: true });
  box.querySelector('.sheet').scrollTop = 0;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-styles]'); if (b) { e.preventDefault(); openStyles(b.dataset.styles); } });

function openSettings(onClose) {
  const box = document.createElement('div');
  box.className = 'modal on settings-pop';
  box.innerHTML = `<div class="sheet wide" role="dialog" aria-modal="true" aria-label="Settings"><header class="dh"><div><p class="kicker">Settings</p><h2>Make it work for you</h2></div></header>${settingsHTML()}<div class="acts"><button class="btn" type="button" id="set-done">Done</button></div></div>`;
  document.body.appendChild(box);
  bindSettings(box);
  const close = () => { box.remove(); if (game) game.busy = false; if (onClose) onClose(); };
  if (game) game.busy = true;
  box.querySelector('#set-done').addEventListener('click', close);
  box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  box.querySelector('#set-done').focus();
}
const saveSettings = () => { try { localStorage.setItem('tri.settings', JSON.stringify(settings)); } catch (e) { } };

let game = null, unsub = [];
const DEFAULT_LOOK = { skin: SKIN[2], hair: HAIR[0], style: 'short', shirt: SHIRTS[0], top: 'tee', pants: PANTS[0], mob: 'none' };
let draft = { name: '', look: { ...DEFAULT_LOOK } };

function spriteURL(look, scale = 6, frame = 0) {
  const s = makeSprite(playerSpec(look));
  const c = document.createElement('canvas'); c.width = 16 * scale; c.height = 16 * scale;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(s, frame * 16, 0, 16, 16, 0, 0, 16 * scale, 16 * scale);
  return c.toDataURL();
}

function header() {
  const cur = store.current();
  const who = document.getElementById('me');
  who.innerHTML = cur ? `<img src="${spriteURL(cur.look, 2)}" alt="" width="24" height="24"><span>${esc(cur.name)}</span>${store.mode === 'local' ? '<button id="switch" class="link">Switch</button>' : store.mode === 'account' ? '<button id="signout" class="link">Sign out</button>' : ''}` : '';
  document.getElementById('switch')?.addEventListener('click', () => { store.signOut(); location.hash = 'home'; route(); });
  document.getElementById('signout')?.addEventListener('click', async () => { await store.accountSignOut(); location.hash = 'signin'; route(); });
  document.querySelectorAll('.top nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + (['features', 'myths', 'support'].includes(view()) ? 'notes' : view().split('-')[0])));
}

function view() { return (location.hash || '#home').slice(1) || 'home'; }
const isPlay = () => view().startsWith('play');
const unlocked = (cur, n) => !!MODS[n] && (n === 1 || !!cur?.['ch' + (n - 1)]?.complete || devMode() || (location.search.includes('unlock') && location.search.includes('test')));
function currentCh(cur) {
  let last = 1;
  for (const n of [1, 2, 3, 4]) { if (!unlocked(cur, n)) break; last = n; if (!cur['ch' + n]?.complete) return n; }
  return last;
}

// Phones: the top bar becomes the logo plus a menu button that slides a side panel out.
(function sideMenu() {
  const top = document.querySelector('.top'), nav = top?.querySelector('nav'), me = document.getElementById('me');
  if (!top || !nav || !me) return;
  const panel = document.createElement('div'); panel.className = 'drawer'; panel.id = 'drawer';
  nav.before(panel); panel.append(nav, me);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'menubtn'; btn.setAttribute('aria-controls', 'drawer'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="vh">Menu</span>';
  top.append(btn);
  const shade = document.createElement('div'); shade.className = 'drawer-shade'; document.body.append(shade);
  const set = open => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('.vh').textContent = open ? 'Close menu' : 'Menu';
    if (open) nav.querySelector('a')?.focus({ preventScroll: true });
  };
  btn.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
  shade.addEventListener('click', () => set(false));
  panel.addEventListener('click', e => { if (e.target.closest('a, button')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); btn.focus(); } });
  window.addEventListener('hashchange', () => set(false));
})();

function route() {
  // #dev switches developer tools on for this browser; #nodev switches them off.
  if (view() === 'dev' || view() === 'nodev') { location.hash = 'home'; return; }
  unsub.forEach(f => f && f()); unsub = [];
  if (game) { game.stop(); game = null; }
  if (!isPlay()) music.stop();
  const cur = store.current();
  const v = view();
  if (store.mode === 'account' && v !== 'contacts' && (!store.access?.ok || !cur)) { renderGate(v); header(); window.scrollTo(0, 0); lastView = 'gate'; return; }
  if (!cur && v !== 'team' && v !== 'contacts') renderWelcome();
  else if (isPlay()) {
    const n = +v.split('-')[1];
    let key = n ? 'ch' + n : (cur.floor || 'ch1');
    if (key !== 'ch1' && !(cur[key]?.flags?.briefed || devMode() || (location.search.includes('unlock') && location.search.includes('test')))) key = 'ch1';
    renderPlay(cur, key);
  }
  else if (v === 'team') renderTeam();
  else if (['notes', 'features', 'myths', 'support'].includes(v)) renderNotes(cur, v);
  else if (v === 'contacts') renderContacts();
  else { renderHome(cur); if (lastView !== 'home' || enterNext) animateDash(); }
  enterNext = false;
  lastView = !cur && v !== 'team' ? 'welcome' : v.split('-')[0];
  header();
  window.scrollTo(0, 0);
}

// Dashboard entrance: sections rise in one after another, meters fill and stars pop.
let lastView = null, enterNext = true;
function animateDash() {
  if (reduceMotion()) return;
  app.classList.remove('enter'); void app.offsetWidth;
  app.querySelectorAll(':scope > section').forEach((sec, i) => sec.style.setProperty('--n', Math.min(i, 8)));
  app.querySelectorAll('.stars5 i').forEach((st, i) => st.style.setProperty('--n', i));
  app.classList.add('enter');
  clearTimeout(animateDash.t); animateDash.t = setTimeout(() => app.classList.remove('enter'), 2400);
}

// ---------- welcome / accounts ----------
function renderWelcome() {
  const profiles = store.mode === 'local' ? store.profiles().filter(p => p.id !== 'cloud') : [];
  app.innerHTML = `
  <section class="band hero">
    <div class="copy">
      <h1>TRI</h1>
      <p class="lede">A walk-around office game about working well with colleagues with disabilities. Five ordinary days, real choices, and a TRI Award at the end.</p>
      ${profiles.length ? `<h2 class="sm">Who\u2019s playing?</h2><ul class="profiles">${profiles.map(p => {
        const s = summary(p);
        return `<li><button class="prof" data-id="${esc(p.id)}"><img src="${spriteURL(p.look, 3)}" alt="" width="48" height="48"><span><b>${esc(p.name)}</b><small>${esc(s.type.name)} \u00b7 ${s.scenarios}/${TOTAL} moments</small></span></button><button class="link del" data-del="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">Remove</button></li>`;
      }).join('')}</ul>` : ''}
      ${creator(profiles.length ? 'Add a player' : 'Create your character')}
      <p class="fine">${store.mode === 'cloud' ? 'Signed in with your Claude account. Your progress is saved to it.' : 'Profiles are saved on this device. Several people can share one device, each with their own progress.'}</p>
    </div>
    <div class="art tower-wrap">${buildingHTML(null)}</div>
  </section>`;
  app.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => { store.select(b.dataset.id); location.hash = 'home'; route(); }));
  app.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.armed) { store.remove(b.dataset.del); route(); }
    else { b.dataset.armed = '1'; b.textContent = 'Tap again to remove'; }
  }));
  bindCreator();
}

// ---------- licensed game: sign in, register, and access that has ended ----------
const fmtDate = t => new Date(t).toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Singapore' });
// Access ends at midnight after the last day, so show the last full day.
const lastDay = t => fmtDate(new Date(t).getTime() - 1000);
function accessLine(a) {
  const left = Math.ceil((new Date(a.expires_at).getTime() - Date.now()) / 86400000);
  return `<p class="fine access${left <= 7 ? ' warn' : ''}">${a.preview ? 'Preview access' : 'Your access'} runs until ${lastDay(a.expires_at)}${left <= 7 ? ` \u00b7 ${left <= 1 ? 'last day' : left + ' days left'}` : ''}.</p>`;
}

function gateShell(inner) {
  return `<section class="band gate"><div class="gatebox">${inner}</div><div class="art tower-wrap gate-art">${buildingHTML(null)}</div></section>`;
}

function renderGate(v) {
  if (!store.ready) { app.innerHTML = gateShell('<p class="lede" role="status">Checking your sign-in\u2026</p>'); return; }
  const a = store.access;
  if (a && !a.ok && a.state !== 'signed_out') return renderLocked(a);
  if (a?.ok && !store.current()) return renderFinish();
  if (v === 'register') return renderRegister();
  return renderSignIn();
}

function pwField(id, label, auto) {
  return `<label for="${id}">${label}</label><div class="pw"><input id="${id}" type="password" autocomplete="${auto}" minlength="8" required><button type="button" class="link pw-show" data-for="${id}" aria-pressed="false">Show</button></div>`;
}
function bindPw(root) {
  root.querySelectorAll('.pw-show').forEach(b => b.addEventListener('click', () => {
    const i = document.getElementById(b.dataset.for), show = i.type === 'password';
    i.type = show ? 'text' : 'password'; b.textContent = show ? 'Hide' : 'Show'; b.setAttribute('aria-pressed', String(show));
  }));
}
const busyBtn = (b, on, text) => { b.disabled = on; if (text) b.textContent = text; };
function showErr(el, msg) { el.textContent = msg || ''; el.hidden = !msg; if (msg) el.scrollIntoView({ block: 'nearest' }); }

function renderSignIn() {
  app.innerHTML = gateShell(`
    <h1>Sign in</h1>
    <p class="lede">Welcome back. Sign in to carry on where you left off.</p>
    <form id="signin" class="acct" novalidate>
      <label for="si-user">Username</label>
      <input id="si-user" autocomplete="username" autocapitalize="none" spellcheck="false" required>
      ${pwField('si-pass', 'Password', 'current-password')}
      <label class="chk"><input type="checkbox" id="si-keep" checked> <span>Keep me signed in on this device</span></label>
      <p class="err" id="si-err" role="alert" hidden></p>
      <div class="acts"><button class="btn" type="submit" id="si-go">Sign in</button></div>
    </form>
    <p>New here? <a href="#register">Register with an access code</a></p>
    <p class="fine">Forgot your password? Ask your course organiser. They can ask us to reset it. On a shared computer, untick \u201cKeep me signed in\u201d.</p>`);
  const f = document.getElementById('signin'), err = document.getElementById('si-err'), go = document.getElementById('si-go');
  bindPw(f);
  document.getElementById('si-user').focus({ preventScroll: true });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const u = document.getElementById('si-user').value, p = document.getElementById('si-pass').value;
    if (!u.trim() || !p) { showErr(err, 'Enter your username and password.'); return; }
    showErr(err, ''); busyBtn(go, true, 'Signing in\u2026');
    try {
      await account.signIn(u, p, document.getElementById('si-keep').checked);
      await store.openAccount();
      location.hash = 'home'; enterNext = true; route();
    } catch (x) { showErr(err, x.message); busyBtn(go, false, 'Sign in'); }
  });
}

function renderRegister() {
  draft.name = draft.name || '';
  const top = `
    <h1>Register</h1>
    <p class="lede">Create your account and your character. You\u2019ll need the access code from your course organiser.</p>
    <div class="acct">
      <label for="rg-code">Access code</label>
      <input id="rg-code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="TRI-XXXX-XXXX" required aria-describedby="rg-code-st">
      <p class="hint" id="rg-code-st" aria-live="polite"></p>
      <label for="rg-user">Username</label>
      <p class="hint" id="rg-user-hint">3 to 20 letters or numbers (. _ - allowed). Please don\u2019t use your NRIC, FIN or passport number.</p>
      <input id="rg-user" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" required aria-describedby="rg-user-hint">
      ${pwField('rg-pass', 'Password (at least 8 characters)', 'new-password')}
      <label class="chk"><input type="checkbox" id="rg-keep" checked> <span>Keep me signed in on this device</span></label>
    </div>`;
  app.innerHTML = gateShell(creator('Design your character', false, { top, submit: 'Create my account' }) + `<p>Already registered? <a href="#signin">Sign in</a></p>`);
  const code = document.getElementById('rg-code'), st = document.getElementById('rg-code-st');
  bindPw(app);
  let t = null, last = '';
  const check = async () => {
    const c = code.value.trim(); if (c === last) return; last = c;
    if (c.replace(/[^a-z0-9]/gi, '').length < 11) { st.textContent = ''; st.className = 'hint'; return; }
    st.textContent = 'Checking\u2026'; st.className = 'hint';
    try {
      const r = await account.checkCode(c);
      if (code.value.trim() !== c) return;
      if (r.ok) { st.textContent = `Code accepted: ${r.places_left} place${r.places_left === 1 ? '' : 's'} left. Access runs until ${lastDay(r.expires_at)}${r.state === 'unused' ? ' (the 60 days start today)' : ''}.`; st.className = 'hint good'; }
      else { st.textContent = STATE_TEXT[r.state] || STATE_TEXT.unknown; st.className = 'hint bad'; }
    } catch (x) { st.textContent = x.message; st.className = 'hint bad'; }
  };
  code.addEventListener('input', () => { clearTimeout(t); t = setTimeout(check, 450); });
  code.addEventListener('blur', check);
  code.focus({ preventScroll: true });
  bindCreator(async ({ name, look, publicBoard }) => {
    const err = document.getElementById('mk-err'), go = app.querySelector('#maker [type=submit]');
    const c = code.value.trim(), u = cleanUsername(document.getElementById('rg-user').value), p = document.getElementById('rg-pass').value;
    const bad = !c ? ['rg-code', 'Enter the access code from your course organiser.']
      : !/^[a-z0-9._-]{3,20}$/.test(u) ? ['rg-user', 'Usernames are 3 to 20 letters or numbers, and may include . _ or -.']
      : /^[stfgm]\d{7}[a-z]$/.test(u) ? ['rg-user', 'That looks like an NRIC or FIN number. Please choose a different username.']
      : p.length < 8 ? ['rg-pass', 'Please choose a password of at least 8 characters.'] : null;
    if (bad) { showErr(err, bad[1]); document.getElementById(bad[0]).focus(); return; }
    showErr(err, ''); busyBtn(go, true, 'Creating your account\u2026');
    try {
      await account.register({ username: u, password: p, code: c, remember: document.getElementById('rg-keep').checked });
      await store.openAccount({ name, look, publicBoard });
      draft = { name: '', look: { ...DEFAULT_LOOK } };
      location.hash = 'home'; enterNext = true; route();
    } catch (x) { showErr(err, x.message); busyBtn(go, false, 'Create my account'); }
  });
}

// Signed in, but no character saved yet (for example, the connection dropped while registering).
function renderFinish() {
  app.innerHTML = gateShell(creator('Design your character', false, { top: '<h1>Almost there</h1><p class="lede">Your account is ready. Design your character to start.</p>', submit: 'Start' }));
  bindCreator(({ name, look, publicBoard }) => { store.create(name, look, publicBoard); location.hash = 'home'; enterNext = true; route(); });
}

function renderLocked(a) {
  const title = { expired: 'Your access has ended', suspended: 'Your access is paused', no_account: 'This isn\u2019t a player account', offline: 'Can\u2019t reach TRI' }[a.state] || 'Please sign in again';
  const text = a.state === 'expired' ? `${a.expires_at ? `The access code for your course ran until ${lastDay(a.expires_at)}. ` : ''}Thanks for playing TRI. If you need more time, ask your course organiser.`
    : a.state === 'suspended' ? STATE_TEXT.suspended
    : a.state === 'no_account' ? 'Admin accounts sign in on the admin dashboard, not in the game.'
    : a.message || 'Check your internet connection and try again.';
  app.innerHTML = gateShell(`<h1>${title}</h1><p class="lede">${esc(text)}</p>
    <div class="acts">${a.state === 'offline' ? '<button class="btn" id="lk-retry" type="button">Try again</button>' : ''}<button class="btn ${a.state === 'offline' ? 'ghost' : ''}" id="lk-out" type="button">Sign out</button></div>`);
  document.getElementById('lk-retry')?.addEventListener('click', async () => { store.ready = false; route(); await store.connect(); route(); });
  document.getElementById('lk-out').addEventListener('click', async () => { await store.accountSignOut(); location.hash = 'signin'; route(); });
}

function swatches(name, list, cur) {
  return `<div class="sw" role="radiogroup" aria-label="${name}">${list.map(c => `<button type="button" role="radio" aria-checked="${c === cur}" aria-label="${name} ${c}" data-k="${name}" data-v="${c}" style="--c:${c}"></button>`).join('')}</div>`;
}

function chips(key, list, cur, label) {
  return `<div class="chips" role="radiogroup" aria-label="${label}">${list.map(([v, t]) => `<button type="button" role="radio" aria-checked="${v === cur}" data-k="${key}" data-v="${v}">${t}</button>`).join('')}</div>`;
}

function creator(title, edit, opts = {}) {
  const l = draft.look;
  return `<form id="maker" class="maker" novalidate>
    ${opts.top || ''}
    <h2 class="sm">${title}</h2>
    <div class="mk">
      <div class="pv">
        <img id="preview" src="${spriteURL(l)}" alt="Your character, front view" width="96" height="96">
        <div class="pv-row"><img id="pv-side" src="${spriteURL(l, 3, 6)}" alt="Side view" width="48" height="48"><img id="pv-back" src="${spriteURL(l, 3, 2)}" alt="Back view" width="48" height="48"></div>
        <button type="button" class="btn ghost sm" id="mk-random">Surprise me</button>
      </div>
      <div class="fields">
        <label for="player-name">${store.mode === 'account' ? 'In-game name' : 'Name'}</label>
        ${store.mode === 'account' ? '<p class="hint" id="name-hint">Shown to your class. A nickname is fine; you don\u2019t need your real name.</p>' : ''}
        <input id="player-name" maxlength="20" autocomplete="nickname" placeholder="e.g. Alex" value="${esc(draft.name)}" required${store.mode === 'account' ? ' aria-describedby="name-hint"' : ''}>
        <span class="lbl">Skin tone</span>${swatches('skin', SKIN, l.skin)}
        <span class="lbl">Hair</span>${chips('style', STYLES, l.style, 'Hair style')}
        ${swatches('hair', HAIR, l.hair)}
        <span class="lbl">Top</span>${chips('top', TOPS, l.top || 'tee', 'Top style')}
        ${swatches('shirt', SHIRTS, l.shirt)}
        <span class="lbl">Trousers</span>${swatches('pants', PANTS, l.pants || PANTS[0])}
        <span class="lbl">Extras</span>
        <div class="chips" aria-label="Extras">${EXTRAS.map(([v, t]) => `<button type="button" aria-pressed="${!!l[v]}" data-t="${v}">${t}</button>`).join('')}</div>
        <span class="lbl">Mobility aid</span>${chips('mob', MOBILITY, l.mob || 'none', 'Mobility aid')}
        <p class="fine">You can play as a character with a disability too. Everyone in TRI is treated the same way.</p>
      </div>
    </div>
    ${!edit && store.mode !== 'cloud' && board.enabled() ? `<label class="chk pubchk"><input type="checkbox" id="mk-public" checked> <span>${store.mode === 'account' ? 'Show my in-game name and progress on my class\u2019s team board. You can turn this off on the Team page.' : 'Show my name and progress on the public team board. Anyone who plays can see it, so a first name or nickname is best. You can turn this off on the Team page.'}</span></label>` : ''}
    ${opts.bottom || ''}
    <p class="err" id="mk-err" role="alert" hidden></p>
    <div class="acts"><button class="btn" type="submit">${edit ? 'Save my look' : opts.submit || 'Start as a new employee'}</button>${edit ? '<button class="btn ghost" type="button" id="mk-cancel">Cancel</button>' : ''}</div>
  </form>`;
}

function bindCreator(onDone) {
  const f = document.getElementById('maker'); if (!f) return;
  const redraw = () => {
    document.getElementById('preview').src = spriteURL(draft.look);
    document.getElementById('pv-side').src = spriteURL(draft.look, 3, 6);
    document.getElementById('pv-back').src = spriteURL(draft.look, 3, 2);
  };
  const sync = () => {
    f.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-checked', String((draft.look[x.dataset.k] ?? (x.dataset.k === 'top' ? 'tee' : x.dataset.k === 'mob' ? 'none' : '')) === x.dataset.v)));
    f.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', String(!!draft.look[x.dataset.t])));
    redraw();
  };
  f.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { draft.look[b.dataset.k] = b.dataset.v; sync(); }));
  f.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { draft.look[b.dataset.t] = !draft.look[b.dataset.t]; sync(); }));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  document.getElementById('mk-random').addEventListener('click', () => {
    draft.look = { skin: pick(SKIN), hair: pick(HAIR), style: pick(STYLES)[0], top: pick(TOPS)[0], shirt: pick(SHIRTS), pants: pick(PANTS),
      glasses: Math.random() < .3, aid: Math.random() < .15, phones: Math.random() < .15, mob: Math.random() < .8 ? 'none' : pick(MOBILITY.slice(1))[0] };
    sync();
  });
  document.getElementById('mk-cancel')?.addEventListener('click', () => onDone?.(null));
  const n = document.getElementById('player-name');
  n.addEventListener('input', () => { draft.name = n.value; });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const name = n.value.trim().slice(0, 20); if (!name) { n.focus(); return; }
    if (onDone) { onDone({ name, look: { ...draft.look }, publicBoard: document.getElementById('mk-public')?.checked !== false }); return; }
    store.create(name, { ...draft.look }, document.getElementById('mk-public')?.checked !== false);
    draft = { name: '', look: { ...DEFAULT_LOOK } };
    location.hash = 'home'; route();
  });
}

// Change the current player's look from the dashboard.
function editLook(cur) {
  draft = { name: cur.name, look: { ...DEFAULT_LOOK, ...cur.look } };
  const box = document.createElement('div');
  box.className = 'modal on'; box.innerHTML = `<div class="sheet wide" role="dialog" aria-modal="true" aria-label="Change your look">${creator('Change your look', true)}</div>`;
  document.body.appendChild(box);
  bindCreator(res => {
    box.remove();
    if (res) { cur.name = res.name; cur.look = res.look; sceneSrc = null; store.save(cur).then(route); }
    draft = { name: '', look: { ...DEFAULT_LOOK } };
  });
  box.querySelector('#player-name')?.focus();
}

// The TRI Award certificate, used on the dashboard and in the ending animation.
function certHTML(cur, s) {
  return `<div class="cert ${s.chapters >= 4 ? 'won' : 'dim'}" role="img" aria-label="The TRI Award certificate for ${esc(cur.name)}${s.chapters >= 4 ? '' : ', locked until all four chapters are complete'}">
      <div class="cert-in">
        <p class="c-top">Certificate of Achievement</p>
        <svg class="wreath" viewBox="0 0 200 40" aria-hidden="true"><g fill="#d9a630"><ellipse cx="82" cy="24.0" rx="5" ry="2.4" transform="rotate(-20 82 24.0)"/><ellipse cx="118" cy="24.0" rx="5" ry="2.4" transform="rotate(20 118 24.0)"/><ellipse cx="71" cy="22.4" rx="5" ry="2.4" transform="rotate(-26 71 22.4)"/><ellipse cx="129" cy="22.4" rx="5" ry="2.4" transform="rotate(26 129 22.4)"/><ellipse cx="60" cy="20.8" rx="5" ry="2.4" transform="rotate(-32 60 20.8)"/><ellipse cx="140" cy="20.8" rx="5" ry="2.4" transform="rotate(32 140 20.8)"/><ellipse cx="49" cy="19.2" rx="5" ry="2.4" transform="rotate(-38 49 19.2)"/><ellipse cx="151" cy="19.2" rx="5" ry="2.4" transform="rotate(38 151 19.2)"/><ellipse cx="38" cy="17.6" rx="5" ry="2.4" transform="rotate(-44 38 17.6)"/><ellipse cx="162" cy="17.6" rx="5" ry="2.4" transform="rotate(44 162 17.6)"/><ellipse cx="27" cy="16.0" rx="5" ry="2.4" transform="rotate(-50 27 16.0)"/><ellipse cx="173" cy="16.0" rx="5" ry="2.4" transform="rotate(50 173 16.0)"/></g><path d="M88 30 Q100 38 112 30" stroke="#d9a630" stroke-width="2" fill="none"/></svg>
        <p class="c-title">The TRI Award</p>
        <p class="c-pres">proudly presented to</p>
        <p class="nm">${esc(cur.name)}</p>
        <p class="for">for understanding and working well with others</p>
        <p class="steps" aria-label="${s.chapters} of 4 chapters complete">${CHAPTERS.map(c => `<span class="${c.n <= s.chapters ? 'on' : ''}">${c.n <= s.chapters ? '\u2605' : c.n}</span>`).join('')}</p>
        <div class="sigs"><p><span class="sig">Priya</span>Team manager</p><p><span class="sig">${s.chapters >= 4 ? new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '\u00a0'}</span>Date</p></div>
        <svg class="medal" viewBox="0 0 120 170" aria-hidden="true">
<path d="M38 96 L22 166 L42 152 L52 170 L62 104 Z" fill="#2f6db0"/><path d="M82 96 L98 166 L78 152 L68 170 L58 104 Z" fill="#24578f"/>
<path d="M40 100 L28 156 L42 146 Z" fill="#4a8fd6"/>
<polygon points="60.0,14.0 65.4,19.4 71.9,15.6 75.7,22.1 83.0,20.2 85.0,27.5 92.5,27.5 92.5,35.0 99.8,37.0 97.9,44.3 104.4,48.1 100.6,54.6 106.0,60.0 100.6,65.4 104.4,71.9 97.9,75.7 99.8,83.0 92.5,85.0 92.5,92.5 85.0,92.5 83.0,99.8 75.7,97.9 71.9,104.4 65.4,100.6 60.0,106.0 54.6,100.6 48.1,104.4 44.3,97.9 37.0,99.8 35.0,92.5 27.5,92.5 27.5,85.0 20.2,83.0 22.1,75.7 15.6,71.9 19.4,65.4 14.0,60.0 19.4,54.6 15.6,48.1 22.1,44.3 20.2,37.0 27.5,35.0 27.5,27.5 35.0,27.5 37.0,20.2 44.3,22.1 48.1,15.6 54.6,19.4" fill="#d9a630"/>
<circle cx="60" cy="60" r="36" fill="#f2c94c" stroke="#b9861d" stroke-width="2"/>
<circle cx="60" cy="60" r="30" fill="none" stroke="#fff3c4" stroke-width="1.5" stroke-dasharray="2 3"/>
<g fill="#b9861d"><ellipse cx="40.0" cy="89.5" rx="3.2" ry="7" transform="rotate(216 40.0 89.5)"/><ellipse cx="31.9" cy="81.1" rx="3.2" ry="7" transform="rotate(236 31.9 81.1)"/><ellipse cx="27.1" cy="70.5" rx="3.2" ry="7" transform="rotate(256 27.1 70.5)"/><ellipse cx="26.2" cy="58.8" rx="3.2" ry="7" transform="rotate(275 26.2 58.8)"/><ellipse cx="29.2" cy="47.5" rx="3.2" ry="7" transform="rotate(295 29.2 47.5)"/><ellipse cx="36.0" cy="38.0" rx="3.2" ry="7" transform="rotate(315 36.0 38.0)"/><ellipse cx="45.5" cy="31.2" rx="3.2" ry="7" transform="rotate(335 45.5 31.2)"/><ellipse cx="80.0" cy="89.5" rx="3.2" ry="7" transform="rotate(-36 80.0 89.5)"/><ellipse cx="88.1" cy="81.1" rx="3.2" ry="7" transform="rotate(-56 88.1 81.1)"/><ellipse cx="92.9" cy="70.5" rx="3.2" ry="7" transform="rotate(-76 92.9 70.5)"/><ellipse cx="93.8" cy="58.8" rx="3.2" ry="7" transform="rotate(-95 93.8 58.8)"/><ellipse cx="90.8" cy="47.5" rx="3.2" ry="7" transform="rotate(-115 90.8 47.5)"/><ellipse cx="84.0" cy="38.0" rx="3.2" ry="7" transform="rotate(-135 84.0 38.0)"/><ellipse cx="74.5" cy="31.2" rx="3.2" ry="7" transform="rotate(-155 74.5 31.2)"/></g>
<text x="60" y="58" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="700" font-size="17" fill="#7a5612">TRI</text>
<text x="60" y="74" text-anchor="middle" font-family="Lexend, sans-serif" font-weight="700" font-size="7" letter-spacing="1" fill="#7a5612">AWARD</text>
</svg>
        ${s.chapters >= 4 ? '' : '<p class="lock">Unlocks after chapter 4</p>'}
      </div>
    </div>`;
}

// Who to contact for help, advice or more information (Singapore).
const CONTACTS = [
  { who: 'SG Enable: Open Door Programme', note: 'Usually contacted by a supervisor or HR', about: 'Grants for equipment, workplace changes and job redesign; accessibility checks; advice from job coaches and occupational therapists', ways: [['Email', 'mailto:opendoor@sgenable.sg', 'opendoor@sgenable.sg']] },
  { who: 'SG Enable: general enquiries', about: 'Disability awareness talks and workshops for staff, and any other questions about disability at work', ways: [['Call', 'tel:+6518008585885', '1800-8585-885'], ['Email', 'mailto:contactus@sgenable.sg', 'contactus@sgenable.sg']] },
  { who: 'Trampolene', about: 'Job coaching for neurodivergent employees, and awareness workshops for teams', ways: [['Email', 'mailto:contact@trampolene.org', 'contact@trampolene.org'], ['WhatsApp', 'https://wa.me/6580440260', '+65 8044 0260']] },
  { who: 'TAFEP', about: 'Workplace discrimination or harassment, especially if your company doesn\u2019t act on a report', hours: 'Monday to Friday, 8.30 am to 5.30 pm (closed 12 pm to 1 pm and on public holidays)', ways: [['Call', 'tel:+6568380969', '6838 0969'], ['Website', 'https://www.tafep.sg', 'tafep.sg']] },
  { who: 'Ambulance or fire', urgent: true, about: 'Someone is hurt, seriously unwell or in danger from a fire', ways: [['Call', 'tel:995', '995']], after: 'Then tell your supervisor.' },
  { who: 'Police', urgent: true, about: 'Immediate danger or a crime', ways: [['Call', 'tel:999', '999']], after: 'Then tell your supervisor.' }
];
function contactCards(list = CONTACTS) {
  return `<div class="contacts">${list.map(c => `<article class="ccard${c.urgent ? ' urgent' : ''}">
    <h3>${esc(c.who)}</h3>${c.note ? `<p class="cnote">${esc(c.note)}</p>` : ''}
    <p class="cabout">${esc(c.about)}</p>
    <div class="cways">${c.ways.map(([k, href, label]) => `<a class="cway" href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}><span>${k}</span>${esc(label)}</a>`).join('')}</div>
    ${c.hours ? `<p class="chours">${esc(c.hours)}</p>` : ''}${c.after ? `<p class="chours">${esc(c.after)}</p>` : ''}
  </article>`).join('')}</div>`;
}
function renderContacts() {
  app.innerHTML = `
  <section class="band contacts-page">
    <h1>Contacts</h1>
    <p class="lede">For anyone who wants to learn more about working with colleagues with disabilities, or needs help or advice. Tap a contact to email, call or message them.</p>
    ${contactCards()}
    <p class="fine">Not sure where to start? Talk to your supervisor or HR first. They can bring in SG Enable or a job coach if needed. More guidance is in <a href="#support">Cards \u00b7 Get support</a>.</p>
  </section>`;
}

// Myth cards (from the "Practical accommodations" and "Difficult questions" guides).
const MYTHS = [
  { myth: 'Accommodations are expensive.', fact: 'Most cost nothing. In a 2020 Job Accommodation Network survey, 56% of US employers said their accommodations cost nothing to put in place. The rest typically cost about US$500.', todo: 'Ask what would help, and check what support is available before ruling anything out.' },
  { myth: 'If it helps one person, it\u2019s special treatment.', fact: 'Reasonable accommodation exists so people can take part on an equal basis with others. Colleagues with disabilities are held to the same standards, and adjustments made for one person often make work easier for the whole team.', todo: 'Keep the same standards, and change how the work is set up.' },
  { myth: 'If someone needs something, they\u2019ll ask.', fact: 'Many people stay quiet. Stigma, fear of losing a job and worry about being seen as a burden make people reluctant to disclose a disability or ask for support.', todo: 'Make helpful changes the default, so nobody has to ask.' },
  { myth: 'Being inclusive means looking after them.', fact: 'Coworkers are teammates, not carers. Resentment builds when staff feel expected to "babysit" a colleague. Everyday mentoring, clear communication and mutual respect work far better.', todo: 'Teach the job as you would for any new hire.' },
  { myth: 'You\u2019ll end up doing their work.', fact: 'Most employees with disabilities meet or exceed expectations.', todo: 'Apply the same expectations you would to anyone else.' },
  { myth: 'Employees with disabilities need more to keep up.', fact: 'Many need little or nothing extra.', todo: 'Ask what would help them do their best work.' },
  { myth: 'You look normal, so you can\u2019t have a disability.', fact: 'Many disabilities aren\u2019t visible, and people may choose not to share theirs.', todo: 'Don\u2019t judge by appearance or ask for proof. Keep anything they share with you private.' },
  { myth: 'They won\u2019t fit in with the team.', fact: 'Often the barrier is other people. Colleagues who worry about saying the wrong thing may keep their distance, which can leave the person feeling shunned.', todo: 'Include them in conversations and activities, and make sure team events are accessible.' }
];

// Where to get support in Singapore, and copy-ready invite wording.
function supportHtml() {
  const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  return `<div class="support">
    <article class="sbox"><h2>When to get help</h2>
      <p>Small, everyday shifts solve a lot, but you shouldn\u2019t have to work everything out on your own. Reach out for formal support when:</p>
      <ul><li>Physical changes or specialised equipment are needed, such as ergonomic workstations, screen-reading software or a new office layout.</li>
      <li>A role needs to change formally, such as redistributing tasks, flexible work arrangements or job carving.</li>
      <li>You\u2019re unsure what support would actually help, or a colleague\u2019s needs change after a shift in duties or a new supervisor.</li>
      <li>A concern about fairness or conflict feels bigger than a conversation between colleagues.</li></ul>
      <p class="sos"><b>Emergency:</b> if someone is hurt or unwell and needs urgent care, call <b>995</b>.</p>
    </article>
    <article class="sbox"><h2>Who to contact</h2>${contactCards()}</article>
    <article class="sbox"><h2>More about SG Enable and TAFEP</h2>
      <h3>Your HR team or manager</h3><p>Start here if a request needs budget approval, equipment, IT access, or formal changes to work hours and duties.</p>
      <h3>SG Enable: Open Door Programme</h3><p>Singapore\u2019s main agency for disability inclusion at work. Registered employers can access:</p>
      <ul><li><b>Job Redesign Grant:</b> up to 90% of costs (capped at S$20,000 per employee, excluding GST) for equipment, workplace changes or job redesign consultancy.</li>
      <li><b>Job Support and Advisory Services:</b> guidance from occupational therapists and job coaches on accommodations, accessibility checks and support after hiring.</li>
      <li><b>Training Grant:</b> subsidised disability inclusion workshops for staff and managers.</li></ul>
      <p>Job placement and job support partners such as ARC, MINDS and SPD provide up to one year of job support. SG Enable also runs free two-hour Disability Awareness talks and the HIRE workshop series.</p>
      <p>Email ${link('mailto:opendoor@sgenable.sg', 'opendoor@sgenable.sg')} \u00b7 ${link('https://www.sgenable.sg/your-first-stop/hiring-employment/employers/employ/open-door-programme', 'Open Door Programme website')}</p>
      <h3>TAFEP</h3><p>The Tripartite Alliance for Fair and Progressive Employment Practices gives guidance on fair treatment, workplace inclusion and employees\u2019 rights under Singapore\u2019s Workplace Fairness Act. ${link('https://www.tafep.sg', 'tafep.sg')}</p>
    </article>
    <article class="sbox"><h2>Copy-paste lines for your next invite</h2>
      <p>These work without anyone having to disclose anything. Swap the [brackets] and send.</p>
      <div class="tpl"><div class="tplh"><h3>Meeting invite</h3><button type="button" class="btn ghost sm" data-copy="tpl-meet">Copy</button></div>
      <pre id="tpl-meet">Agenda: [topics and how long each will take].
Files: [attached; text-based so they work with screen readers].
Live captions will be on. Join with camera or audio, and use the chat if you\u2019d rather type.
There\u2019s a short break at [time].
A written recap with decisions and next steps will follow by [time].
If something would help you take part, message [name] privately.</pre></div>
      <div class="tpl"><div class="tplh"><h3>Event invite</h3><button type="button" class="btn ghost sm" data-copy="tpl-event">Copy</button></div>
      <pre id="tpl-event">Team lunch: [day, date], [start time] to [end time], at [venue, address].
Getting there: step-free entrance [yes / no / not sure], lift [yes / no], accessible toilet [yes / no]. Nearest drop-off: [place].
Noise: [quiet / lively]. Table booked for [number], with a corner seat if you\u2019d prefer it.
Menu: [link or options, including halal, vegetarian and non-alcoholic].
Come for 15 minutes or the whole hour. No need to reply with a reason.
If something would help you join, message [name] privately.</pre></div>
    </article>
  </div>`;
}

// ---------- dashboard ----------
function heroText(cur, n) {
  const ch = cur['ch' + n] || {}, c = MODS[n].CORE, done = Object.keys(ch.done || {}).filter(id => c.includes(id)).length;
  if (n === 1 && !ch.flags?.briefed) return 'It\u2019s your first day as a buddy for two new teammates. Walk the office, talk to people, and choose how you respond.';
  if (n === 2 && !ch.flags?.briefed) return 'Chapter 2 is ready. Take the lift to Level 6 and talk to Priya for your next assignment on the Level 7 workshop floor.';
  if (n === 3 && !ch.flags?.briefed) return 'Chapter 3 is ready. Talk to Priya on Level 6, then head up to the cafeteria and balcony on Level 8.';
  if (n === 4 && !ch.flags?.briefed) return 'Chapter 4 is ready. Talk to Priya on Level 6, then take the lift to the leadership floor on Level 9.';
  if (!ch.complete) return `You\u2019re partway through Chapter ${n}. ${c.length - done} moments left.`;
  return 'All four chapters are done, and the TRI Award is yours. Replay any moment to raise your score.';
}

function factCards() {
  return [0, 1, 2].map(i => FACTS[(factAt + i) % FACTS.length]).map(([t, x]) => `<article class="fact"><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`).join('');
}

function renderHome(cur) {
  const s = summary(cur);
  const n = currentCh(cur), M = MODS[n], ch = cur['ch' + n] || {};
  const done = Object.keys(ch.done || {}).filter(id => M.CORE.includes(id)).length, total = M.CORE.length;
  const notes = cur.notes || [];
  const greet = (h => h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening')(new Date().getHours());
  const cta = ch.complete ? `Replay chapter ${n}` : ch.flags?.briefed ? `Continue chapter ${n}` : `Start chapter ${n}`;
  const allNotes = [1, 2, 3, 4].flatMap(k => Object.entries(MODS[k].NOTES).map(([id, x]) => ({ id, k, ...x, scene: MODS[k].SCENES[id].title })));
  app.innerHTML = `
  <section class="band hero">
    <div class="copy">
      <p class="rank"><img src="${spriteURL(cur.look, 3)}" alt="" width="48" height="48"><span>${esc(s.type.name)}</span>${starRow(s.stars)}</p>
      <p class="typeline">${esc(s.type.text)}${s.type.first != null ? ` <span>(${s.type.first}% right first time)</span>` : ''} <button type="button" class="link stylesbtn" data-styles="${esc(s.type.id)}">What do the styles mean?</button></p>
      <h1>${greet}, ${esc(cur.name)}.</h1>
      <p class="lede">${heroText(cur, n)}</p>
      <div class="prog" aria-label="Chapter ${n} progress"><span style="width:${Math.round(done / total * 100)}%"></span></div>
      <p class="progl">Chapter ${n} \u00b7 ${done} of ${total} moments</p>
      <div class="acts"><a class="btn" href="#play">${cta}</a><a class="btn ghost" href="#team">Team board</a><a class="btn ghost" href="#notes">Field notes (${notes.length})</a><button class="btn ghost" id="edit-look" type="button">Change my look</button></div>
      ${store.note ? `<p class="fine warn">${esc(store.note)}</p>` : ''}
      ${store.mode === 'account' && store.access?.expires_at ? accessLine(store.access) : ''}
    </div>
    <div class="art tower-wrap">${buildingHTML(cur)}</div>
  </section>

  <section class="band meters">
    ${[['Trust', s.level.t, 'How much colleagues feel they can rely on you'], ['Respect', s.level.r, 'Language, autonomy and privacy'], ['Inclusion', s.level.i, 'Whether people feel part of the team'], ['Energy', s.energy, 'Weak answers and doing everything for people drain it. At zero, take a 10-minute break.']]
      .map(([l, v, t], i) => `<div class="m"><span class="ml">${l}</span><b class="mw">${i === 3 ? `<span class="enum">${v}<small>/100</small></span> ` : ''}${i === 3 ? (v <= 0 && s.energyRefill ? `Empty \u00b7 back in ${Math.ceil(s.energyRefill / 60000)} min` : v >= 70 ? 'Plenty left' : v >= 40 ? 'Running low' : 'Worn out') : levelWord(v)}</b><span class="meter${i === 3 ? ' en' : ''}" role="meter" aria-label="${l}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v ?? 0}" aria-valuetext="${i === 3 ? v + ' of 100' : levelWord(v)}"><i style="width:${v ?? 0}%"></i></span><span class="mt">${t}</span></div>`).join('')}
  </section>

  <section class="band facts">
    <div class="fh"><h2>Good to know</h2><button class="btn ghost sm" id="more-facts">Show more tips</button></div>
    <div class="fgrid" id="facts" aria-live="polite">${factCards()}</div>
  </section>

  <section class="band chapters" id="chapters">
    <h2>Chapters</h2>
    <div class="grid4">${CHAPTERS.map(c => {
      const open = unlocked(cur, c.n), cc = cur['ch' + c.n], cs = s.byCh['ch' + c.n], tot = MODS[c.n]?.CORE.length;
      let status = 'Being written', btn = '';
      if (MODS[c.n] && !open) status = `Unlocks after chapter ${c.n - 1}`;
      if (open) {
        status = cc?.complete ? `Complete \u00b7 ${cs.pct}%` : `${cs.n}/${tot} moments`;
        if (MODS[c.n].FEATURE_COUNT) status += ` \u00b7 ${cs.features}/${MODS[c.n].FEATURE_COUNT} features`;
        if (c.n > 1 && !cc?.flags?.briefed) status = 'Talk to Priya on Level 6 to begin';
        btn = `<a class="btn sm" href="#play-${cc?.flags?.briefed || c.n === 1 ? c.n : 1}">${cc?.complete ? 'Replay' : cc?.flags?.briefed ? 'Continue' : 'Play'}</a>`;
      }
      return `<article class="chap ${open ? 'open' : ''}"><p class="cn">Chapter ${c.n}</p><h3>${c.title}</h3><p>${c.text}</p><p class="cs">${status}</p>${btn}</article>`;
    }).join('')}</div>
  </section>

  <section class="band award">
    ${certHTML(cur, s)}
    <div>
      ${s.chapters >= 4 ? `<h2>You\u2019ve earned the TRI Award</h2><p>Congratulations, ${esc(cur.name)}. You finished all four chapters, learning to work well with everyone on the team.</p>` : `<h2>${s.chapters}/4 chapters toward your award</h2>
      <p>Finish all four chapters to receive the TRI Award at the Level 6 townhall.</p>`}
    </div>
  </section>

  <section class="band settings">
    <h2>Settings</h2>
    <p class="fine">You can also change these during the game with the Settings button.</p>
    ${settingsHTML()}
    ${devMode() ? `<div class="devbox"><h3>Developer tools</h3><p class="fine">Developer version. Jump straight into a chapter without replaying earlier ones.</p><div class="acts">${[1, 2, 3, 4].map(k => `<button class="btn sm" data-devstart="ch${k}">Start at chapter ${k}</button>`).join('')}<button class="btn ghost sm" data-devpanel="1">More developer tools</button></div></div>` : ''}
    <div class="acts">${[1, 2, 3].filter(k => cur['ch' + k]).map(k => `<button class="btn ghost sm" data-reset="${k}">Restart chapter ${k}</button>`).join('')}</div>
  </section>`;
  document.getElementById('edit-look').addEventListener('click', () => editLook(cur));
  document.getElementById('more-facts').addEventListener('click', () => { factAt = (factAt + 3) % FACTS.length; document.getElementById('facts').innerHTML = factCards(); });
  bindSettings(app.querySelector('.band.settings'));
  app.querySelectorAll('[data-devstart]').forEach(b => b.addEventListener('click', () => { pendingDev = ['start', b.dataset.devstart]; location.hash = 'play-' + b.dataset.devstart.slice(2); if (view() === 'play-' + b.dataset.devstart.slice(2)) route(); }));
  app.querySelectorAll('[data-devpanel]').forEach(b => b.addEventListener('click', () => { pendingDev = ['panel']; location.hash = 'play'; }));
  app.querySelectorAll('[data-reset]').forEach(r => r.addEventListener('click', () => {
    const k = 'ch' + r.dataset.reset;
    if (!r.dataset.armed) { r.dataset.armed = '1'; r.textContent = 'Tap again to restart. Field notes are kept.'; return; }
    cur[k] = { done: {}, flags: {}, energy: 100, complete: false, answers: cur[k]?.answers || {}, features: [] };
    store.save(cur).then(route);
  }));
}

// ---------- field notes ----------
function renderNotes(cur, tab = 'notes') {
  const notes = cur.notes || [];
  const all = [1, 2, 3, 4].flatMap(k => Object.entries(MODS[k].NOTES).map(([id, x]) => ({ id, k, ...x, scene: MODS[k].SCENES[id].title })));
  const feats = [1, 2, 3, 4].flatMap(k => Object.entries(MODS[k].FEATURES || {}).filter(([c]) => c !== 'H').map(([c, f]) => ({ c, k, ...f, found: (cur['ch' + k]?.features || []).includes(c), M: MODS[k].META })));
  const found = feats.filter(f => f.found).length;
  const card = (front, back, label) => `<button type="button" class="flip" aria-pressed="false" aria-label="${esc(label)}. Tap to flip."><span class="fc front">${front}<span class="hint">Tap to flip</span></span><span class="fc back">${back}</span></button>`;
  const locked = (big, hint) => `<div class="flip locked"><span class="fc front"><span class="fk">Locked</span><b>${big}</b><span class="hint">${hint}</span></span></div>`;
  const notesHtml = [1, 2, 3, 4].map(k => `<h2>Chapter ${k} \u00b7 ${esc(CHAPTERS[k - 1].title)}</h2><div class="cards">${all.filter(x => x.k === k).map(x => notes.includes(x.id)
    ? card(`<span class="fk">Field note</span><b>${esc(x.title)}</b>`, `<span class="fk">${esc(x.title)}</span>${esc(x.text)}`, x.title)
    : locked('?', `Finish \u201c${esc(x.scene)}\u201d`)).join('')}</div>`).join('');
  const mythHtml = `<div class="cards">${MYTHS.map(m => card(`<span class="fk">Myth</span><b>\u201c${esc(m.myth)}\u201d</b>`, `<span class="fk">The facts</span>${esc(m.fact)}<span class="mdo"><b>What to do:</b> ${esc(m.todo)}</span>`, 'Myth: ' + m.myth).replace('class="flip"', 'class="flip tall myth"')).join('')}</div>`;
  const featHtml = [2, 3, 4].map(k => `<h2>Level ${MODS[k].META.level} \u00b7 ${esc(MODS[k].META.floor)}</h2><div class="cards">${feats.filter(f => f.k === k).map(f => f.found
    ? card(`<span class="fk">Level ${f.M.level} \u00b7 ${esc(f.M.floor)}</span><b>${esc(f.title)}</b>`, `<span class="fk">Helps: ${esc(f.helps)}</span>${esc(f.text)}`, f.title).replace('class="flip"', 'class="flip tall"')
    : locked('?', `Find it on Level ${f.M.level} and look for the blue !`).replace('class="flip locked"', 'class="flip locked tall"')).join('')}</div>`).join('');
  app.innerHTML = `
  <section class="band notes notes-page">
    <h1>Your cards</h1>
    <div class="tabs" role="tablist" aria-label="Card collections">
      <a role="tab" href="#notes" aria-selected="${tab === 'notes'}" class="tab">Field notes <span>${notes.length}/${all.length}</span></a>
      <a role="tab" href="#features" aria-selected="${tab === 'features'}" class="tab">Accessibility features <span>${found}/${feats.length}</span></a>
      <a role="tab" href="#myths" aria-selected="${tab === 'myths'}" class="tab">Myths <span>${MYTHS.length}</span></a>
      <a role="tab" href="#support" aria-selected="${tab === 'support'}" class="tab">Get support</a>
    </div>
    <p class="sub">${{ notes: 'Quick tips you unlock as you play. Tap a card to flip it.', features: 'Every accessibility feature you inspect in the game is saved here. Tap a card to see who it helps.', myths: 'Common assumptions, flipped with the facts. Tap a card to see the evidence and what to do.', support: 'When a small shift isn\u2019t enough, here\u2019s where to go in Singapore, plus ready-to-send invite wording.' }[tab]}</p>
    ${tab === 'notes' ? notesHtml : tab === 'features' ? featHtml : tab === 'myths' ? mythHtml : supportHtml()}
    <div class="acts"><a class="btn ghost" href="#home">Back to dashboard</a><a class="btn" href="#play">Keep playing</a></div>
  </section>`;
  app.querySelectorAll('button.flip').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
  app.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const t = document.getElementById(b.dataset.copy).innerText;
    try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch (e) { b.textContent = 'Select the text to copy'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 2000);
  }));
}

// ---------- play ----------
// Developer tools exist only in the developer edition, where they are always on.
const devMode = () => EDITION === 'dev';
let pendingDev = null;

function renderPlay(cur, key) {
  app.innerHTML = `
  <section class="play wide">
    <div class="pbar"><a href="#home" class="back">Dashboard</a><div id="hud" class="hud"></div><button id="musicBtn" class="btn ghost sm" aria-pressed="${settings.music !== false}">${settings.music !== false ? 'Music on' : 'Music off'}</button><button id="helpBtn" class="btn ghost sm">Help</button><button id="setBtn" class="btn ghost sm">Settings</button><button id="tasksBtn" class="btn ghost sm">List</button>${devMode() ? '<button id="devBtn" class="btn ghost sm dev">Dev tools</button>' : ''}</div>
    <div class="stage" id="stage">
      <div class="screen" id="screen"><canvas id="cv" width="${settings.pixel ? 240 : 960}" height="${settings.pixel ? 160 : 640}" aria-label="Floor map. Use the arrow keys or the joystick to move."></canvas><button type="button" class="mm" id="mapBtn" aria-label="Open the live floor map"><span id="floor" class="floor"></span><canvas id="mini" aria-hidden="true"></canvas><span class="mmhint">Tap for map</span></button><div id="tasks" class="tasks"></div><button type="button" id="helpFab" class="helpfab" aria-label="Help: what do I do now?">? Help</button>
        <div class="dlg" id="dlg"><p class="who" id="who-sp" hidden></p><p class="text" id="text"></p><span id="more" class="more" hidden>\u25bc</span><div id="choices" class="choices" hidden></div></div>
        <div class="pad" id="pad">
          <div class="dpad" role="group" aria-label="Move"><button type="button" data-dir="up" aria-label="Up"></button><button type="button" data-dir="left" aria-label="Left"></button><button type="button" data-dir="right" aria-label="Right"></button><button type="button" data-dir="down" aria-label="Down"></button></div>
          <div class="ab"><button id="btnB" class="b" aria-label="Today\u2019s list, or skip text">List</button><button id="btnA" class="a" aria-label="Talk, read or continue">Talk</button></div>
        </div>
        <button type="button" class="fsbtn" id="fsBtn" aria-label="Full screen">\u26f6</button>
      </div>
      <p class="keys">Arrow keys or WASD to move \u00b7 Z or Enter to talk \u00b7 X for today\u2019s list \u00b7 M for the map \u00b7 H for help</p>
      <p class="rotate-tip">Turn your phone sideways for a bigger, widescreen view.</p>
    </div>
    <div id="modal" class="modal"></div>
    <div id="live" class="sr" aria-live="polite"></div>
  </section>`;
  const $ = id => document.getElementById(id);
  applySettings();
  game = new Game({ canvas: $('cv'), mini: $('mini'), mapBtn: $('mapBtn'), floor: $('floor'), screen: $('screen'), dlg: $('dlg'), who: $('who-sp'), text: $('text'), more: $('more'), choices: $('choices'), pad: $('pad'), btnA: $('btnA'), btnB: $('btnB'), helpBtn: $('helpBtn'), helpFab: $('helpFab'), hud: $('hud'), tasks: $('tasks'), tasksBtn: $('tasksBtn'), modal: $('modal'), live: $('live') },
    { onSave: s => store.save(s), onExit: () => { location.hash = 'home'; }, settings: () => settings, summary, certificate: save => certHTML(save, summary(save)), unlock: () => devMode() || (location.search.includes('unlock') && location.search.includes('test')), reset: () => { for (const k of Object.keys(cur)) if (/^ch\d+$/.test(k)) delete cur[k]; cur.notes = []; delete cur.floor; delete cur.en; store.save(cur).then(() => { location.hash = 'home'; route(); }); } }, { ch1: C1, ch2: C2, ch3: C3, ch4: C4 });
  game.start(cur, key);
  document.getElementById('devBtn')?.addEventListener('click', () => game.devPanel());
  document.getElementById('setBtn').addEventListener('click', openSettings);
  // Full screen (and sideways on phones that allow it) for a proper widescreen game.
  const fs = $('fsBtn'), stage = $('stage');
  const inFs = () => document.fullscreenElement === stage || document.webkitFullscreenElement === stage;
  fs.addEventListener('click', async () => {
    try {
      if (inFs()) { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      await (stage.requestFullscreen || stage.webkitRequestFullscreen).call(stage);
      try { await screen.orientation?.lock?.('landscape'); } catch (e) { /* not every device allows this */ }
    } catch (e) { stage.classList.toggle('pseudo-fs'); }
  });
  const fsSync = () => { fs.classList.toggle('on', inFs() || stage.classList.contains('pseudo-fs')); document.body.classList.toggle('in-fs', inFs()); };
  document.addEventListener('fullscreenchange', fsSync); document.addEventListener('webkitfullscreenchange', fsSync);
  unsub.push(() => { document.removeEventListener('fullscreenchange', fsSync); document.removeEventListener('webkitfullscreenchange', fsSync); if (inFs()) document.exitFullscreen?.(); try { screen.orientation?.unlock?.(); } catch (e) { } });
  if (pendingDev) { const [cmd, k] = pendingDev; pendingDev = null; setTimeout(() => { if (cmd === 'start') game.devStart(k); else game.devPanel(); }, 400); }
  if (location.search.includes('test')) window.__tri = game;
  const vol = () => (settings.vol ?? 40) / 100;
  const kick = () => { if (isPlay() && settings.music !== false) music.start(vol()); };
  addEventListener('pointerdown', kick, { once: true }); addEventListener('keydown', kick, { once: true });
  unsub.push(() => { removeEventListener('pointerdown', kick); removeEventListener('keydown', kick); });
  if (music.on) music.setVolume(vol());
  const mb = $('musicBtn');
  mb.addEventListener('click', () => {
    settings.music = settings.music === false; saveSettings();
    mb.textContent = settings.music ? 'Music on' : 'Music off'; mb.setAttribute('aria-pressed', settings.music);
    if (settings.music) music.start(vol()); else music.stop();
  });
}

// ---------- team ----------
function renderTeam() {
  app.innerHTML = `
  <section class="band team">
    <h1>Team board</h1>
    <p class="lede">Who\u2019s climbing toward the TRI Award.</p>
    ${store.mode !== 'cloud' && board.enabled() && store.current() ? `<label class="chk pubchk"><input type="checkbox" id="me-public" ${store.current().publicBoard === true ? 'checked' : ''}> <span>Show <b>${esc(store.current().name)}</b> on ${store.mode === 'account' ? 'my class\u2019s' : 'the public'} team board</span></label>` : ''}
    <div class="scroll"><table class="stack" id="board"><thead><tr><th>Player</th><th>Style</th><th>Moments</th><th>Score</th><th>Field notes</th></tr></thead><tbody><tr><td colspan="5">Loading\u2026</td></tr></tbody></table></div>
    <p><button type="button" class="link stylesbtn" data-styles="${esc(store.current() ? summary(store.current()).type.id : '')}">What do the play styles mean?</button></p>
    <p class="fine">${store.mode === 'cloud' ? 'Everyone who can open this page sees in-game names, ranks and scores. Individual answers are visible only to the page\u2019s owner and editors.' : store.mode === 'account' ? 'Everyone in your class (on your access code) who chooses to show their progress appears here, newest first. It refreshes every 20 seconds. Your own row is highlighted.' : board.enabled() ? 'Everyone who plays TRI and chooses to show their progress appears here, newest first. It refreshes every 20 seconds. Names you add yourself are highlighted.' : 'Showing the players saved on this device.'}</p>
  </section>
  <section class="band insights" id="ins"></section>`;
  document.getElementById('me-public')?.addEventListener('change', async e => {
    const cur = store.current(); if (!cur) return;
    e.target.disabled = true; await store.setPublic(cur, e.target.checked); e.target.disabled = false;
    route();
  });
  unsub.push(store.watchBoard(rows => {
    const tb = document.querySelector('#board tbody'); if (!tb) return;
    if (!rows) { tb.innerHTML = '<tr><td colspan="5">The board couldn\u2019t load.</td></tr>'; return; }
    if (!rows.length) { tb.innerHTML = '<tr><td colspan="5">No players yet. Be the first.</td></tr>'; return; }
    rows.sort((a, b) => (b.chapters - a.chapters) || (b.scenarios - a.scenarios) || (b.pct - a.pct));
    tb.innerHTML = rows.map(r => `<tr${r.mine ? ' class="mine"' : ''}><td><span class="pl"><img src="${spriteURL(r.look || {}, 2)}" alt="" width="32" height="32">${esc(r.name)}</span></td><td>${esc(r.type?.name || 'Newcomer')}</td><td>${Number(r.scenarios) || 0}/${TOTAL}</td><td>${Number(r.pct) || 0}% ${starRow(Number(r.stars) || 0)}</td><td>${Number(r.notes) || 0}</td></tr>`).join('');
  }));
  unsub.push(store.watchAnswers(list => {
    const box = document.getElementById('ins'); if (!box) return;
    if (!list || (store.mode !== 'cloud' && board.enabled())) { box.innerHTML = ''; return; }
    const rows = [1, 2, 3, 4].flatMap(k => MODS[k].OBJECTIVES.map(o => [k, o.id])).map(([k, id]) => {
      const arr = list.map(a => a[id]).filter(Boolean);
      const n = arr.length;
      const best = arr.reduce((s, a) => s + a.filter(Boolean).length, 0), qs = arr.reduce((s, a) => s + a.length, 0);
      return { id, title: `Ch ${k} \u00b7 ${MODS[k].SCENES[id].title}`, n, pct: qs ? Math.round(best / qs * 100) : null };
    });
    box.innerHTML = `<h2>Which moments are hardest</h2>
      <p class="sub">Share of first-try answers that were the strongest option. The design target is that at least 30% of first tries miss, so a moment makes people think. Bars past the line are too easy.</p>
      <div class="hbars">${rows.map(r => `<div class="hb"><span class="hl">${esc(r.title)}</span><span class="ht"><i style="width:${r.pct ?? 0}%" class="${r.pct > 70 ? 'easy' : ''}"></i><em style="left:70%"></em></span><span class="hv">${r.pct === null ? 'No plays' : r.pct + '% \u00b7 ' + r.n + (r.n === 1 ? ' player' : ' players')}</span></div>`).join('')}</div>`;
  }));
}

// ---------- boot ----------

// ---------- opening: logo animation, then a start screen ----------
// Plays when the app opens on the home page (once per visit). Tap, click or press a key to skip the logo.
function walkerStrip(look, dir = 'right') {
  const s = makeSprite(playerSpec(look)), c = document.createElement('canvas');
  c.width = 32; c.height = 16;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const d = DIRS[dir];
  g.drawImage(s, d * 32, 0, 32, 16, 0, 0, 32, 16);
  return c.toDataURL();
}
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!settings.calm;

// ---------- the TRI building: one floor per chapter, top to bottom ----------
const SLICES = { 1: [1, 9], 2: [1, 9], 3: [3, 11], 4: [1, 9] };
const sliceSrc = {};
const floorImg = n => sliceSrc[n + (settings.pixel ? 'p' : 's')] || (sliceSrc[n + (settings.pixel ? 'p' : 's')] = (c => (settings.pixel ? c : smooth4(c)).toDataURL())(floorSlice(MODS[n], CAST, ...SLICES[n])));
function buildingHTML(cur) {
  const s = cur ? summary(cur) : null, now = cur ? currentCh(cur) : 1;
  const floors = [4, 3, 2, 1].map(n => {
    const M = MODS[n], open = cur ? unlocked(cur, n) : n === 1, cc = cur?.['ch' + n], cs = s?.byCh['ch' + n];
    const status = !open ? `Unlocks after chapter ${n - 1}` : cc?.complete ? `Complete \u00b7 ${cs.pct}%` : cs?.n ? `${cs.n} of ${M.CORE.length} moments` : 'Ready to start';
    const label = `Level ${M.META.level} \u00b7 ${M.META.floor}`;
    const inner = `<img src="${floorImg(n)}" alt="" width="480" height="144"><span class="tw-tag"><b>${esc(label)}</b><span>Chapter ${n}: ${esc(M.META.title)}</span></span><span class="tw-st">${!open ? '\ud83d\udd12 ' : cc?.complete ? '\u2605 ' : ''}${esc(status)}</span>`;
    const cls = `tw-floor${open ? '' : ' locked'}${cc?.complete ? ' done' : ''}${cur && n === now && open && !cc?.complete ? ' now' : ''}`;
    return open && cur
      ? `<a class="${cls}" href="#play-${cc?.flags?.briefed || n === 1 ? n : 1}" aria-label="${esc(label)}, chapter ${n}: ${esc(M.META.title)}. ${esc(status)}. Play.">${inner}</a>`
      : `<div class="${cls}" role="img" aria-label="${esc(label)}, chapter ${n}: ${esc(M.META.title)}. ${esc(status)}.">${inner}</div>`;
  }).join('');
  return `<div class="tower">
    <div class="tw-sign" aria-hidden="true"><i></i><i></i><i></i><span>TRI</span><i></i><i></i><i></i></div>
    <div class="tw-body">${floors}<div class="tw-lobby"><span>Ground floor \u00b7 Lobby</span></div></div>
  </div>`;
}

// ---------- opening: a quiet pixel office, a line from the guide, then the logo ----------
const QUOTE = 'Working well with a colleague who has a disability doesn\u2019t take special training. It takes clear communication, basic respect and a willingness to ask.';
function playLogo() {
  return new Promise(done => {
    const still = reduceMotion();
    const el = document.createElement('div');
    el.className = 'logofx night' + (still ? ' still' : '');
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'TRI. ' + QUOTE);
    el.innerHTML = `<p class="lf-quote" aria-hidden="true"><span class="lf-typed"></span><span class="lf-caret"></span></p>
      <img class="lf-scene" src="${(settings.pixel ? pixelScene(CAST) : smooth4(pixelScene(CAST))).toDataURL()}" alt="">
      <div class="lf-logo"><div class="lf-mark"><span class="lf-l" style="--i:0">T</span><span class="lf-l" style="--i:1">R</span><span class="lf-l" style="--i:2">I</span></div><div class="lf-bar"></div></div>
      <p class="lf-skip">Tap to skip</p>`;
    document.body.append(el);
    const typed = el.querySelector('.lf-typed');
    let finished = false, timers = [];
    const finish = () => { if (finished) return; finished = true; timers.forEach(clearTimeout); el.classList.add('out'); setTimeout(() => { el.remove(); done(); }, 450); removeEventListener('keydown', finish); };
    el.addEventListener('pointerdown', finish); addEventListener('keydown', finish);
    if (still) { typed.textContent = QUOTE; el.classList.add('logo'); timers.push(setTimeout(finish, 2600)); return; }
    let i = 0;
    const step = () => { typed.textContent = QUOTE.slice(0, ++i); if (i < QUOTE.length) timers.push(setTimeout(step, QUOTE[i - 1] === '.' ? 260 : 24)); else timers.push(setTimeout(() => el.classList.add('logo'), 500), setTimeout(finish, 2700)); };
    timers.push(setTimeout(step, 700));
  });
}

// ---------- start screen: a night-time arcade welcome ----------
function pixelPlant() {
  const c = document.createElement('canvas'); c.width = 16; c.height = 16;
  drawTile(c.getContext('2d'), 'P', 0, 0, ['P'], () => 'none');
  return c.toDataURL();
}
function startScreen() {
  return new Promise(go => {
    const profiles = store.mode === 'local' ? store.profiles().filter(p => p.id !== 'cloud') : [];
    const cur = store.current(), still = reduceMotion();
    const walkers = [CAST.priya, { ...CAST.daniel, mob: 'chair' }, CAST.siti, { ...CAST.weiling, mob: 'cane' }, CAST.ben, { ...CAST.grace, phones: true }];
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const stars = Array.from({ length: 46 }, () => `<i style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 58).toFixed(1)}%;--t:${(1.5 + rnd() * 3).toFixed(1)}s;--s:${rnd() < .2 ? 4 : 2}px"></i>`).join('');
    const plant = pixelPlant();
    const el = document.createElement('div');
    el.className = 'startfx night' + (still ? ' still' : '');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'TRI start screen');
    el.innerHTML = `<div class="sf-stars" aria-hidden="true">${stars}</div><div class="sf-moon" aria-hidden="true"></div>
      <div class="sf-grid" aria-hidden="true"></div>
      <div class="sf-frame">
        <p class="sf-pill"><i></i>An office game about working well together<i></i></p>
        <h1 class="sf-logo">TRI</h1>
        <p class="sf-tag">Learn to work well with colleagues with disabilities, one floor at a time.</p>
        <div class="sf-acts">
          <button class="sf-btn" data-go="settings" type="button">Settings</button>
          ${store.mode === 'account' && !(store.access?.ok && cur)
            ? `<button class="sf-btn" data-go="register" type="button">Register</button><button class="sf-btn sf-go" data-go="signin" type="button">Sign in</button>`
            : `<button class="sf-btn sf-go" data-go="${cur ? 'home' : 'new'}" type="button">${cur ? 'Continue' : 'Start'}</button>`}
        </div>
        <p class="sf-hint">${store.mode === 'account' ? (store.access?.ok && cur ? `Signed in as <b>${esc(cur.name)}</b>` : 'New here? Register with the access code from your course organiser.') : cur ? `Playing as <b>${esc(cur.name)}</b> \u00b7 <button type="button" class="link" data-go="switch">${profiles.length > 1 ? 'Switch player' : 'New player'}</button>` : profiles.length ? `<button type="button" class="link" data-go="pick">I\u2019ve played before</button>` : 'Next, you\u2019ll choose your name and design your character.'}</p>
      </div>
      <div class="sf-floor" aria-hidden="true">${walkers.map((l, i) => `<span class="walker" style="--d:${i * 2.3}s;background-image:url(${walkerStrip(l)})"></span>`).join('')}</div>`;
    document.body.append(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const close = where => { el.classList.add('out'); setTimeout(() => { el.remove(); go(where); }, 380); };
    el.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
      // Settings opens as a pop-up over the start screen; the start screen stays.
      if (b.dataset.go === 'settings') { openSettings(() => b.focus({ preventScroll: true })); return; }
      close(b.dataset.go);
    }));
    el.querySelector('.sf-go').focus({ preventScroll: true });
  });
}

async function opening(ready) {
  const h = view();
  if (location.search.includes('test') && !location.search.includes('intro')) return;
  if (store.mode === 'account') {
    document.body.classList.add('opening');
    await ready;
    if (store.access?.ok && store.current()) { try { if (sessionStorage.getItem('tri.opened')) { document.body.classList.remove('opening'); return; } } catch (e) { } }
    if (!['home', 'signin', 'register'].includes(h)) { document.body.classList.remove('opening'); return; }
  }
  try { if (sessionStorage.getItem('tri.opened') && store.mode !== 'account') return; sessionStorage.setItem('tri.opened', '1'); } catch (e) { }
  if (h !== 'home' && store.mode !== 'account') return;
  // Straight to the start screen; the page behind stays hidden until the player chooses.
  document.body.classList.add('opening');
  const where = await startScreen();
  document.body.classList.remove('opening');
  if (where === 'switch') { store.signOut(); }
  if (where === 'contacts') { location.hash = 'contacts'; route(); return; }
  if (where === 'signin' || where === 'register') { location.hash = where; route(); return; }
  location.hash = 'home';
  enterNext = true;
  route();
  if (where === 'new') setTimeout(() => { document.getElementById('maker')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' }); document.getElementById('player-name')?.focus({ preventScroll: true }); }, 350);
}

addEventListener('hashchange', route);
store.on(() => { if (view() !== 'play') header(); });
applySettings();
if (EDITION === 'dev') document.querySelector('.top .brand')?.insertAdjacentHTML('afterend', '<a class="devtag" href="https://claude.ai/artifact/HB6DSvEpQ6GCFisL3vECwi" target="_blank" rel="noopener" title="Open the user version">Developer version \u00b7 open user version</a>');
const ready = store.connect();
route();
opening(ready);
ready.then(() => { if ((store.mode === 'cloud' || store.mode === 'account') && !isPlay()) route(); else if (store.mode === 'account') route(); });
