import { featurePhoto } from './photos.js';
// TRI game engine: one continuous building. Floors, lift, grid movement, NPC talk,
// scenario runner, debriefs and a minimap.
import { T, drawTile, makeSprite, DIRS, drawMarker, WALK, smooth4, playerSpec } from './art.js';
import { energyNow, energyWait, spendEnergy, ENERGY } from './store.js';

const VW = 240, VH = 160, MOVE_MS = 170, NPC_MS = 300;
const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const score = o => (o.fx?.t || 0) + (o.fx?.r || 0) + (o.fx?.i || 0);
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
const MINI = { wall: '#3a3631', floor: '#efe7d6', path: '#e8b92f', thing: '#b7a78c', plant: '#7a9a68', lift: '#d8432f', quiet: '#86a493' };

export class Game {
  // mods: { ch1: module, ch2: module }. Each chapter module is one floor of the building.
  constructor(el, hooks, mods) {
    this.el = el; this.hooks = hooks; this.mods = mods;
    this.g = el.canvas.getContext('2d');
    this.mg = el.mini.getContext('2d');
    this.held = []; this.busy = false; this.running = false;
    this.onKey = this.onKey.bind(this); this.onKeyUp = this.onKeyUp.bind(this);
    this.loop = this.loop.bind(this);
    this.bindUI();
  }

  // ---------- lifecycle ----------
  start(save, key) {
    this.save = save;
    this.player = makeSprite(playerSpec(save.look));
    this.held = []; this.busy = false;
    addEventListener('keydown', this.onKey); addEventListener('keyup', this.onKeyUp);
    this.running = true; this.last = performance.now(); requestAnimationFrame(this.loop);
    this.enterFloor(key);
  }

  stop() {
    this.running = false;
    removeEventListener('keydown', this.onKey); removeEventListener('keyup', this.onKeyUp);
    if (this.ch) { if (!this.leaving) this.ch.pos = { x: this.p.x, y: this.p.y, dir: this.p.dir }; this.hooks.onSave(this.save); }
  }

  state(key) {
    return this.save[key] || (this.save[key] = { done: {}, flags: {}, energy: 100, complete: false, answers: {}, features: [] });
  }

  canVisit(key) { return key === 'ch1' || !!this.save[key]?.flags?.briefed || this.hooks.unlock(); }

  enterFloor(key, arriving) {
    this.key = key; this.CH = this.mods[key]; this.ch = this.state(key);
    this.save.floor = key;
    const M = this.CH.MAP;
    this.mapCanvas = document.createElement('canvas');
    this.mapCanvas.width = M[0].length * T; this.mapCanvas.height = M.length * T;
    const g = this.mapCanvas.getContext('2d');
    M.forEach((row, y) => [...row].forEach((c, x) => drawTile(g, c, x, y, M, this.CH.FLOOR)));
    this.npcs = this.CH.NPCS.map(n => ({ ...n, home: n.dir, px: n.x * T, py: n.y * T, mv: null, pi: 0, step: 0, wait: 600 + Math.random() * 1200, sprite: makeSprite(this.CH.CAST[n.id]) }));
    const hm = this.npcs.find(n => n.id === 'huimin'); if (hm && this.ch.done.huimin) hm.dir = 'down';
    this.buildMini();
    const pos = arriving || !this.ch.pos ? this.CH.START : this.ch.pos;
    this.p = { x: pos.x, y: pos.y, dir: pos.dir || 'up', px: pos.x * T, py: pos.y * T, moving: null, step: 0 };
    this.el.floor.textContent = `Level ${this.CH.META.level} \u00b7 ${this.CH.META.floor}`;
    this.el.screen.classList.remove('fade');
    this.hud();
    if (!this.ch.flags.started) {
      this.ch.flags.started = true;
      this.busy = true;
      (async () => {
        if (this.transition) await this.transition;
        await this.chapterCard(this.CH.META);
        for (const t of this.CH.ARRIVE) await this.say('', this.sub(t));
      })().then(() => { this.busy = false; this.hideDlg(); return this.checkUrgent(); });
    } else (this.transition || Promise.resolve()).then(() => setTimeout(() => this.checkUrgent(), 300));
  }

  // ---------- input ----------
  onKey(e) {
    if (!this.running || this.el.modal.classList.contains('on')) return;
    const k = e.key, dir = KEYS[k];
    if (dir) {
      e.preventDefault();
      if (this.choice) { if (!e.repeat) this.moveChoice(dir === 'up' || dir === 'left' ? -1 : 1); return; }
      if (!this.held.includes(dir)) this.held.push(dir);
      if (!e.repeat) this.tap = dir;
      return;
    }
    if (k === 'z' || k === 'Z' || k === 'Enter' || k === ' ') { if (e.target.tagName === 'BUTTON' && !this.choice && !this.waiting) return; e.preventDefault(); if (!e.repeat) this.pressA(); }
    if (k === 'x' || k === 'X' || k === 'Escape') { if (!e.repeat) this.pressB(); }
    if ((k === 'm' || k === 'M') && !e.repeat) this.openMap();
    if ((k === 'h' || k === 'H' || k === '?') && !e.repeat) this.help();
  }
  onKeyUp(e) { const dir = KEYS[e.key]; if (dir) this.held = this.held.filter(d => d !== dir); }
  pressA() {
    if (this.choice) { this.pick(this.choice.focus); return; }
    if (this.waiting) { this.waiting(); return; }
    if (this.task?.kind === 'use') { if (!this.p.moving) this.useCheck(); return; }
    if (!this.busy && !this.p.moving) this.interact();
  }
  pressB() {
    if (this.waiting) { this.waiting(); return; }
    if (!this.busy) this.toggleTasks();
  }

  // Virtual joystick: drag the knob; the strongest direction past a small dead zone is the one you walk.
  // In a list of choices, a flick up or down moves the highlight.
  bindStick(stick, knob) {
    let id = null, cx = 0, cy = 0, dir = null, flicked = false;
    const R = () => stick.getBoundingClientRect().width / 2;
    const setDir = d => {
      if (d === dir) return;
      if (dir) this.held = this.held.filter(x => x !== dir);
      dir = d;
      if (d) { if (!this.held.includes(d)) this.held.push(d); this.tap = d; }
    };
    const move = e => {
      if (e.pointerId !== id) return;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const r = R(), len = Math.hypot(dx, dy), max = r * .62;
      if (len > max) { dx *= max / len; dy *= max / len; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const dead = r * .22;
      const d = len < dead ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      if (this.choice) { if (d && !flicked) { this.moveChoice(d === 'up' || d === 'left' ? -1 : 1); flicked = true; } if (!d) flicked = false; return; }
      setDir(d);
      stick.classList.toggle('active', !!d);
    };
    const end = e => {
      if (e.pointerId !== id) return;
      id = null; flicked = false; setDir(null);
      knob.style.transform = ''; stick.classList.remove('active', 'held');
    };
    stick.addEventListener('pointerdown', e => {
      e.preventDefault(); id = e.pointerId; stick.setPointerCapture?.(id);
      const r = stick.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      stick.classList.add('held'); move(e);
    });
    stick.addEventListener('pointermove', move);
    stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end); stick.addEventListener('lostpointercapture', end);
  }

  bindUI() {
    const el = this.el;
    el.pad.querySelectorAll('[data-dir]').forEach(b => {
      const d = b.dataset.dir;
      const down = e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); if (this.choice) { this.moveChoice(d === 'up' || d === 'left' ? -1 : 1); return; } if (!this.held.includes(d)) this.held.push(d); this.tap = d; };
      const up = () => { this.held = this.held.filter(x => x !== d); };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    });
    if (el.stick) this.bindStick(el.stick, el.knob);
    el.btnA.addEventListener('pointerdown', e => { e.preventDefault(); this.pressA(); });
    el.btnB.addEventListener('pointerdown', e => { e.preventDefault(); this.pressB(); });
    el.dlg.addEventListener('click', e => { if (!e.target.closest('button') && this.waiting) this.waiting(); });
    el.tasksBtn.addEventListener('click', () => this.toggleTasks());
    el.mapBtn.addEventListener('click', () => this.openMap());
    el.helpBtn?.addEventListener('click', () => this.help());
    el.helpFab?.addEventListener('click', () => this.help());
  }

  // ---------- world ----------
  visible(n) { return !!n.dev || !n.when || n.when(this.ch, this.save); }
  pose(n) { return this.CH.POSE ? this.CH.POSE(n.id, this.ch) : null; }
  people() { return this.npcs.filter(n => this.visible(n)); }
  occupies(n, x, y) { return (n.x === x && n.y === y) || !!(n.mv && n.mv.tx === x && n.mv.ty === y); }
  walkable(x, y) { const c = (this.CH.MAP[y] || '')[x]; return !!c && WALK.includes(c); }
  solid(x, y) { return !this.walkable(x, y) || this.people().some(n => this.occupies(n, x, y)); }
  npcBlocked(x, y, self) {
    if (!this.walkable(x, y)) return true;
    const p = this.p;
    if ((p.x === x && p.y === y) || (p.moving && p.moving.tx === x && p.moving.ty === y)) return true;
    return this.people().some(n => n !== self && this.occupies(n, x, y));
  }

  updateNpcs(dt) {
    const frozen = this.mapOpen ? false : this.busy || this.waiting || this.choice || this.el.modal.classList.contains('on');
    for (const n of this.people()) {
      if (n.mv) {
        n.mv.t += dt;
        const k = Math.min(1, n.mv.t / (n.mv.dur || NPC_MS));
        n.px = (n.mv.fx + (n.mv.tx - n.mv.fx) * k) * T; n.py = (n.mv.fy + (n.mv.ty - n.mv.fy) * k) * T;
        if (k >= 1) { n.x = n.mv.tx; n.y = n.mv.ty; n.mv = null; n.step ^= 1; }
        continue;
      }
      if (n.route?.length && !frozen) {
        const d = n.route[0], [dx, dy] = STEP[d]; n.dir = d;
        if (this.npcBlocked(n.x + dx, n.y + dy, n)) { n.stuck = (n.stuck || 0) + dt; if (n.stuck > 700 && n.goal) this.routeTo(n, n.goal.x, n.goal.y); continue; }
        n.route.shift(); n.mv = { fx: n.x, fy: n.y, tx: n.x + dx, ty: n.y + dy, t: 0 };
        continue;
      }
      if (!n.path || frozen || this.pose(n)) continue;
      n.wait -= dt; if (n.wait > 0) continue;
      const d = n.path[n.pi % n.path.length];
      if (d === 'wait') { n.pi++; n.wait = 1600; continue; }
      const [dx, dy] = STEP[d]; n.dir = d;
      if (this.npcBlocked(n.x + dx, n.y + dy, n)) { n.wait = 500; continue; }
      n.mv = { fx: n.x, fy: n.y, tx: n.x + dx, ty: n.y + dy, t: 0 }; n.pi++; n.wait = 250;
    }
  }

  loop(now) {
    if (!this.running) return;
    const dt = Math.min(50, now - this.last); this.last = now;
    this.update(dt); this.draw(now);
    requestAnimationFrame(this.loop);
  }

  update(dt) {
    this.updateNpcs(dt);
    const p = this.p;
    if (p.moving) {
      p.moving.t += dt;
      const k = Math.min(1, p.moving.t / (p.moving.dur || MOVE_MS));
      p.px = (p.moving.fx + (p.moving.tx - p.moving.fx) * k) * T;
      p.py = (p.moving.fy + (p.moving.ty - p.moving.fy) * k) * T;
      if (k >= 1) { p.x = p.moving.tx; p.y = p.moving.ty; p.moving = null; p.step ^= 1; }
      return;
    }
    if (this.task && this.task.kind !== 'use') { this.updateMove(); return; }
    if ((this.busy && !this.task) || this.waiting || this.choice) { this.tap = null; return; }
    let d = this.held[this.held.length - 1] || this.tap;
    this.tap = null;
    if (d) this.autoTarget = null;
    else if (this.autoTarget) d = this.autoStep();
    if (!d) return;
    p.dir = d;
    const [dx, dy] = STEP[d];
    if (!this.solid(p.x + dx, p.y + dy)) p.moving = { fx: p.x, fy: p.y, tx: p.x + dx, ty: p.y + dy, t: 0 };
  }

  cineK(now) {
    const t = now - this.cine.t0;
    const e = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    if (t < 700) return e(t / 700);
    if (t < 1900) return 1;
    return e(Math.max(0, 1 - (t - 1900) / 700));
  }

  // Hands-on tasks inside a scene:
  //  push   - steer a wheelchair: move towards it to push, away from it to pull
  //  escort - the person follows you to a place
  //  use    - go and use an accommodation (a tile, an area or a person), then interact
  inRect(x, y, r) { return x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]; }

  updateMove() {
    const P = this.task, n = P.npc, p = this.p;
    if (n.mv) return;
    if (this.inRect(n.x, n.y, P.rect)) { this.task = null; if (P.settle) (this.settles = this.settles || []).push({ n, ...P.settle }); P.res(); return; }
    if (this.waiting || this.choice) return;
    const d = this.held[this.held.length - 1] || this.tap; this.tap = null;
    if (!d) return;
    const [dx, dy] = STEP[d], fx = p.x + dx, fy = p.y + dy;
    const free = (x, y) => this.walkable(x, y) && !this.people().some(o => o !== n && this.occupies(o, x, y));
    const DUR = 240;
    p.dir = d;
    if (n.x === fx && n.y === fy) {
      if (P.kind === 'escort') {
        // Walking into the person you're walking with swaps places, so a dead end can never trap you.
        n.mv = { fx: n.x, fy: n.y, tx: p.x, ty: p.y, t: 0, dur: DUR }; n.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[d];
        p.moving = { fx: p.x, fy: p.y, tx: fx, ty: fy, t: 0, dur: DUR };
        return;
      }
      if (P.kind !== 'push' || !free(fx + dx, fy + dy)) return;
      n.mv = { fx: n.x, fy: n.y, tx: fx + dx, ty: fy + dy, t: 0, dur: DUR }; n.dir = d;
      p.moving = { fx: p.x, fy: p.y, tx: fx, ty: fy, t: 0, dur: DUR };
    } else if (free(fx, fy)) {
      const adj = Math.abs(n.x - p.x) + Math.abs(n.y - p.y) === 1;
      if (adj) { n.mv = { fx: n.x, fy: n.y, tx: p.x, ty: p.y, t: 0, dur: DUR }; n.dir = d; }
      p.moving = { fx: p.x, fy: p.y, tx: fx, ty: fy, t: 0, dur: DUR };
      if (!adj) { n.mv = null; }
    }
  }

  useCheck() {
    const t = this.task, p = this.p, [dx, dy] = STEP[p.dir], tx = p.x + dx, ty = p.y + dy;
    const M = this.CH.MAP, c = (M[ty] || '')[tx], under = M[p.y][p.x];
    const ok = (t.tile && (c === t.tile || under === t.tile || (t.tile === 'r' && c === 'H')))
      || (t.rect && this.inRect(tx, ty, t.rect))
      || (t.npc && this.occupies(t.npc, tx, ty));
    if (ok) { this.task = null; t.res(); }
    else this.toast('Not quite. ' + this.sub(t.hint));
  }

  startTask(kind, spec) {
    const t = { kind, hint: spec.hint, rect: spec.rect, tile: spec.tile, settle: spec.settle, npc: spec.npc ? this.npcs.find(n => n.id === spec.npc) : null };
    if (kind !== 'use' && !t.npc) return Promise.resolve();
    if (kind === 'use' && spec.npc && !t.npc) return Promise.resolve();
    const el = this.el;
    el.dlg.classList.add('on', 'narr'); el.dlg.classList.remove('you');
    el.who.hidden = false; el.who.textContent = 'Your turn';
    el.choices.hidden = true; el.more.hidden = true;
    el.text.textContent = this.sub(spec.hint);
    el.live.textContent = this.sub(spec.hint);
    return new Promise(res => { t.res = res; this.task = t; });
  }

  // The tile a "use" task points at, nearest to the player.
  taskSpot() {
    const t = this.task; if (!t) return null;
    if (t.npc) return { x: t.npc.x, y: t.npc.y };
    if (t.rect) return { x: Math.round((t.rect[0] + t.rect[2]) / 2), y: Math.round((t.rect[1] + t.rect[3]) / 2) };
    let best = null, bd = 1e9;
    this.CH.MAP.forEach((r, y) => [...r].forEach((c, x) => { if (c === t.tile) { const d = Math.abs(x - this.p.x) + Math.abs(y - this.p.y); if (d < bd) { bd = d; best = { x, y }; } } }));
    return best;
  }

  draw(now) {
    const g = this.g, p = this.p;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    let z = 1, fx = p.px + 8, fy = p.py + 8;
    if (this.cine && !this.cine.still) { const k = this.cineK(now); z = 1 + k; fx += (this.cine.tx - fx) * k; fy += (this.cine.ty - fy) * k; }
    const vw = VW / z, vh = VH / z, mw = this.mapCanvas.width, mh = this.mapCanvas.height;
    const cx = Math.max(0, Math.min(mw - vw, fx - vw / 2)), cy = Math.max(0, Math.min(mh - vh, fy - vh / 2));
    // Smooth mode draws the world at 4x with smoothing and sub-pixel camera; pixel mode is crisp 1x.
    const smooth = !this.hooks.settings().pixel, SC = this.el.canvas.width / VW;
    const R = v => smooth ? v : Math.round(v);
    g.imageSmoothingEnabled = smooth; g.imageSmoothingQuality = 'high';
    g.fillStyle = '#14263a'; g.fillRect(0, 0, this.el.canvas.width, this.el.canvas.height);
    g.setTransform(z * SC, 0, 0, z * SC, -R(cx * z * SC), -R(cy * z * SC));
    this.el.canvas.classList.toggle('smooth', smooth);
    this.smooth = smooth;
    if (smooth) g.drawImage(smooth4(this.mapCanvas), 0, 0, this.mapCanvas.width, this.mapCanvas.height); else g.drawImage(this.mapCanvas, 0, 0);
    const ppl = this.people();
    const ents = ppl.map(n => ({ y: n.py, draw: () => this.drawSprite(n.sprite, n.dir, n.mv ? (Math.floor(n.mv.t / (NPC_MS / 2)) + n.step) % 2 : 0, R(n.px), R(n.py), this.pose(n), n.act, now) }));
    const walking = !!p.moving;
    ents.push({ y: p.py, draw: () => this.drawSprite(this.player, p.dir, walking ? (Math.floor(p.moving.t / (MOVE_MS / 2)) + p.step) % 2 : 0, R(p.px), R(p.py)) });
    ents.sort((a, b) => a.y - b.y).forEach(e => e.draw());
    const quests = ppl.filter(n => this.quest(n.id));
    const cb = !!this.hooks.settings().cb;
    for (const n of quests) drawMarker(g, Math.round(n.px), Math.round(n.py), now, cb ? 'quest-cb' : null);
    for (const m of this.CH.MARKERS(this.ch)) drawMarker(g, m.x, m.y, now);
    for (const o of this.clueSpots()) drawMarker(g, o.x * T, o.y * T + 4, now + 150, 'clue');
    for (const [id, v] of Object.entries(this.CH.FEATURE_SPOTS || {})) if (!(this.ch.features || []).includes(id)) drawMarker(g, v.x * T, v.y * T + 4, now + 300, cb ? 'feature-cb' : 'feature');
    if (this.task) {
      const t = this.task;
      g.globalAlpha = .45 + .35 * Math.sin(now / 200);
      g.strokeStyle = '#fffdf2'; g.lineWidth = 2;
      if (t.rect && t.kind !== 'use') { const r = t.rect; g.strokeRect(r[0] * T + 1, r[1] * T + 1, (r[2] - r[0] + 1) * T - 2, (r[3] - r[1] + 1) * T - 2); }
      g.globalAlpha = 1;
      if (t.kind === 'use') { const sp = this.taskSpot(); if (sp) { if (!t.npc) { g.strokeStyle = '#f6c443'; g.lineWidth = 2; g.strokeRect(sp.x * T + 1, sp.y * T + 1, T - 2, T - 2); } drawMarker(g, sp.x * T, sp.y * T, now, cb ? 'quest-cb' : null); } }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    this.drawMini(cx, cy, vw, vh, quests, now);
  }

  drawSprite(img, dir, frame, x, y, pose, act, now) {
    const g = this.g;
    if (pose === 'fallen') {
      g.save(); g.translate(x + 8, y + 10); g.rotate(-Math.PI / 2);
      const [si, k] = this.smooth ? [smooth4(img), 4] : [img, 1];
      g.drawImage(si, DIRS.down * 32 * k, 0, 16 * k, 16 * k, -8, -8, 16, 16); g.restore();
      g.fillStyle = 'rgba(120,180,210,.55)'; g.fillRect(x - 4, y + 12, 10, 3);
      return;
    }
    const bob = act === 'typing' && Math.floor(now / 320) % 2 ? 1 : 0;
    g.fillStyle = 'rgba(42,36,32,.18)'; g.fillRect(x + 3, y + 14, 10, 2);
    const [si, k] = this.smooth ? [smooth4(img), 4] : [img, 1];
    g.drawImage(si, (DIRS[dir] * 2 + frame) * 16 * k, 0, 16 * k, 16 * k, x, y - 2 + bob, 16, 16);
    if (act === 'typing') {
      const f = Math.floor(now / 160) % 4;
      g.fillStyle = '#fffdf2';
      if (f === 0) g.fillRect(x + 3, y + 8, 1, 1);
      if (f === 2) g.fillRect(x + 12, y + 8, 1, 1);
    } else if (act === 'carry' && dir !== 'up') {
      g.fillStyle = '#d6a468'; g.fillRect(x + 3, y + 6, 10, 7);
      g.fillStyle = '#b8864c'; g.fillRect(x + 3, y + 11, 10, 2);
      g.fillStyle = '#efd6a8'; g.fillRect(x + 7, y + 6, 2, 7);
    }
  }

  // A scene with a clue waits until the player has read it (a note or desk card, marked with a gold ?).
  clueNeeded(r) {
    const x = this.ref(r), cl = x.CH.SCENES[x.id]?.clue;
    return cl && !x.ch.flags[cl.flag] && !x.ch.done[x.id] ? cl : null;
  }

  // Clues (notes and desk cards) the player hasn't read yet, one marker per clue.
  clueSpots() {
    if (!this.ch.flags.briefed) return [];
    const seen = new Set(), out = [];
    for (const o of this.CH.OBJECTS) {
      const f = this.CH.OBJECT_FLAGS[o.id];
      if (!f || this.ch.flags[f] || seen.has(o.id)) continue;
      seen.add(o.id); out.push(o);
    }
    return out;
  }

  // ---------- minimap ----------
  // Live minimap: a zoomed-out view of the real floor art that follows you, with people moving on it.
  buildMini() {
    this.miniW = 150; this.miniH = 100; this.miniK = 0.4;
    this.el.mini.width = this.miniW; this.el.mini.height = this.miniH;
  }

  drawMini(cx, cy, vw, vh, quests, now) {
    const g = this.mg, k = this.miniK, W = this.miniW, H = this.miniH, mc = this.mapCanvas;
    const sw = W / k, sh = H / k;
    const sx = Math.max(0, Math.min(mc.width - sw, this.p.px + 8 - sw / 2)), sy = Math.max(0, Math.min(mc.height - sh, this.p.py + 8 - sh / 2));
    const X = x => (x - sx) * k, Y = y => (y - sy) * k;
    g.imageSmoothingEnabled = true;
    g.fillStyle = '#14263a'; g.fillRect(0, 0, W, H);
    g.drawImage(mc, sx, sy, sw, sh, 0, 0, W, H);
    g.fillStyle = 'rgba(20,38,58,.18)'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1;
    g.strokeRect(Math.round(X(cx)) + .5, Math.round(Y(cy)) + .5, Math.round(vw * k) - 1, Math.round(vh * k) - 1);
    const blink = Math.floor(now / 400) % 2;
    const dot = (x, y, r, c, ring) => { g.beginPath(); g.arc(X(x) , Y(y), r, 0, 7); g.fillStyle = c; g.fill(); if (ring) { g.lineWidth = 1.5; g.strokeStyle = ring; g.stroke(); } };
    for (const [id, v] of Object.entries(this.CH.FEATURE_SPOTS || {})) if (!(this.ch.features || []).includes(id)) { g.fillStyle = '#2f6db0'; g.fillRect(X(v.x * T + 4), Y(v.y * T + 4), 4, 4); g.strokeStyle = '#fff'; g.strokeRect(X(v.x * T + 4) - .5, Y(v.y * T + 4) - .5, 5, 5); }
    for (const o of this.clueSpots()) { g.fillStyle = '#f6c443'; g.fillRect(X(o.x * T + 4), Y(o.y * T + 4), 4, 4); g.strokeStyle = '#14263a'; g.strokeRect(X(o.x * T + 4) - .5, Y(o.y * T + 4) - .5, 5, 5); }
    for (const n of this.people()) if (!quests.includes(n)) dot(n.px + 8, n.py + 8, 2.2, '#e6f1fc', '#14263a');
    const cbm = !!this.hooks.settings().cb;
    for (const n of quests) {
      if (cbm) { const x = X(n.px + 8), y = Y(n.py + 8); g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 4.5, y + 3); g.lineTo(x - 4.5, y + 3); g.closePath(); g.fillStyle = '#E69F00'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#14263a'; g.stroke(); }
      else dot(n.px + 8, n.py + 8, 3.4, '#f6c443', '#14263a');
    }
    const sp = this.task?.kind === 'use' ? this.taskSpot() : this.task?.rect ? { x: this.task.rect[0], y: this.task.rect[1], w: this.task.rect[2] - this.task.rect[0] + 1, h: this.task.rect[3] - this.task.rect[1] + 1 } : null;
    if (sp) { g.strokeStyle = blink ? '#f6c443' : '#ffffff'; g.lineWidth = 2; g.strokeRect(X(sp.x * T), Y(sp.y * T), (sp.w || 1) * T * k, (sp.h || 1) * T * k); }
    dot(this.p.px + 8, this.p.py + 8, 3.6, blink ? '#e0563f' : '#ffffff', '#14263a');
  }

  // ---------- full map ----------
  // ---------- help ----------
  async help() {
    if (!this.running || this.waiting || this.choice || this.el.modal.classList.contains('on')) return;
    const wasBusy = this.busy; this.busy = true;
    const A = this.activeKey(), AM = this.mods[A], ach = this.state(A), touch = this.touch();
    let now = '';
    if (this.task) now = this.sub(this.task.hint);
    else {
      const u = this.pendingUrgent();
      if (u) now = `${this.CH.CAST[u.npc]?.name || 'Someone'} needs help first: ${u.where}. Look for the flashing !`;
      else if (!ach.flags.briefed) now = `Talk to Priya in her office on Level 6 (top left) to start Chapter ${AM.META.n}.`;
      else {
        const next = AM.OBJECTIVES.filter(o => !o.bonus && !ach.done[o.id] && !this.locked(o, A))[0];
        const lvl = next ? (next.level || AM.META.level) : AM.META.level;
        now = next ? `Next: ${next.label}. Go to Level ${lvl} \u00b7 ${next.where}.${lvl !== this.CH.META.level ? ' Take the lift in the lobby.' : ' People who need you have a ! above them.'}` : 'Everything here is done. Take the lift to explore, or go back to the dashboard.';
        const nfl = this.featuresLeft(A);
        if (nfl) now = `First, look at every accessibility feature on Level ${AM.META.level}: ${AM.FEATURE_COUNT - nfl} of ${AM.FEATURE_COUNT} so far. They have a blue ! above them. Quests start after that.`;
        const ncl = !nfl && next && this.clueNeeded(A + ':' + next.id);
        if (ncl) now = `Next: ${next.label}. First: ${this.sub(ncl.hint)}`;
      }
    }
    const act = await this.modal(`
      <header class="dh"><div><p class="kicker">Help</p><h2>Stuck? Here\u2019s what to do</h2></div></header>
      <p class="key">${esc(now)}</p>
      <h3>Controls</h3>
      <ul class="helplist">${touch
        ? '<li>Move with the arrow pad.</li><li>Tap <b>Talk</b> to talk to people, read signs and use accessibility features.</li><li>Tap <b>List</b> for today\u2019s tasks.</li><li>Tap the minimap for the full floor map.</li>'
        : '<li>Move with the arrow keys or WASD.</li><li>Press <b>Z</b> or <b>Enter</b> to talk to people, read signs and use accessibility features.</li><li>Press <b>X</b> for today\u2019s list and <b>M</b> for the map.</li>'}
        <li>A red <b>!</b> means someone needs you. A blue <b>!</b> marks an accessibility feature you haven\u2019t looked at yet. A gold <b>?</b> is a clue, like a note or a desk card: reading it can unlock a better answer later.</li>
        <li>Use the lift in the lobby to change floors or go back to the dashboard.</li>
        <li>Talk to anyone again to replay a moment. Your best score is kept.</li></ul>
      <div class="acts"><button class="btn" data-act="map">Show me on the map</button><button class="btn ghost" data-act="list">See today\u2019s list</button>${ach.flags.briefed ? `<button class="btn ghost" data-act="brief">Hear Priya\u2019s briefing again</button>` : ''}<button class="btn ghost" data-act="close">Close</button></div>`);
    this.busy = wasBusy;
    if (act === 'map') this.openMap();
    if (act === 'list') { this.hud(); this.el.tasks.classList.add('on'); }
    if (act === 'brief' && !this.task) {
      this.busy = true;
      const nodes = AM.SCENES.intro.nodes.filter(n => n.s || n.n);
      (async () => { for (const n of nodes) await this.say(n.s ? this.who(n.s) : '', this.sub(n.t || n.n)); })()
        .finally(() => { this.busy = wasBusy; this.hideDlg(); });
    }
  }

  // ---------- developer tools ----------
  sceneMax(sc) {
    const fx = { t: 0, r: 0, i: 0, e: 0 }; let max = 0;
    for (const n of sc.nodes) if (n.q && !n.free) {
      const opts = n.o.filter(o => !o.abort), m = Math.max(...opts.map(score)), b = opts.find(o => score(o) === m);
      max += m; for (const k of ['t', 'r', 'i']) fx[k] += b.fx?.[k] || 0;
    }
    return { pts: max, max, fx };
  }

  devComplete(key) {
    const ch = this.state(key), M = this.mods[key];
    Object.assign(ch.flags, { briefed: true, started: true, complete: true, boss: true });
    ch.complete = true;
    for (const id of M.CORE) if (!ch.done[id]) ch.done[id] = this.sceneMax(M.SCENES[id]);
    for (const o of M.OBJECTIVES) if (o.urgent && !ch.done[o.id]) ch.done[o.id] = this.sceneMax(M.SCENES[o.id]);
    ch.features = [...new Set([...(ch.features || []), ...Object.keys(M.FEATURES || {}).map(c => c === 'H' ? 'r' : c)])];
    this.save.notes = this.save.notes || [];
    for (const id of M.CORE) if (!this.save.notes.includes(id)) this.save.notes.push(id);
    ch.energy = this.energy();
  }

  devStart(key) {
    const keys = Object.keys(this.mods);
    for (const k of keys.slice(0, keys.indexOf(key))) this.devComplete(k);
    const ch = this.state(key);
    ch.flags.briefed = true;
    this.enterFloor(key, true);
    this.hooks.onSave(this.save);
    this.toast(`Developer: started chapter ${this.mods[key].META.n}`);
  }

  async devScene(key, id) {
    const M = this.mods[key], sc = M.SCENES[id];
    const st = this.state(key); st.flags.briefed = true; st.flags.started = true;
    const speakers = sc.nodes.map(n => n.s).filter(x => x && x !== 'you');
    const here = k => speakers.find(x => this.mods[k].NPCS.some(n => n.id === x));
    const floor = here(key) || !speakers.length ? key : (Object.keys(this.mods).find(k => here(k)) || key);
    if (this.key !== floor) this.enterFloor(floor, true);
    const who = sc.nodes.map(n => n.s).find(s => s && s !== 'you' && this.npcs.some(n => n.id === s))
      || (M.OBJECTIVES.find(o => o.id === id)?.npc);
    const npc = this.npcs.find(n => n.id === who);
    if (npc) {
      npc.dev = true;
      for (const [dx, dy, d] of [[0, 1, 'up'], [1, 0, 'left'], [-1, 0, 'right'], [0, -1, 'down']]) {
        const x = npc.x + dx, y = npc.y + dy;
        if (this.walkable(x, y) && !this.people().some(o => this.occupies(o, x, y))) { Object.assign(this.p, { x, y, px: x * T, py: y * T, dir: d, moving: null }); break; }
      }
    }
    this.busy = true;
    try { await this.runScene(key + ':' + id); } finally { if (npc) npc.dev = false; this.busy = false; this.hideDlg(); this.hud(); }
  }

  async devPanel() {
    if (!this.running || this.busy || this.waiting || this.choice || this.task) return;
    this.busy = true;
    const keys = Object.keys(this.mods);
    const act = await this.modal(`
      <header class="dh"><div><p class="kicker">Developer tools</p><h2>Jump anywhere</h2></div></header>
      <p class="small">Only you see this. These buttons change the current save.</p>
      <h3>Start at a chapter</h3>
      <p class="small">Marks earlier chapters complete with full marks, then takes you to that chapter\u2019s floor.</p>
      <div class="acts">${keys.map(k => `<button class="btn sm" data-act="start:${k}">Chapter ${this.mods[k].META.n} \u00b7 Level ${this.mods[k].META.level}</button>`).join('')}</div>
      <h3>Play one moment</h3>
      <p class="small">Puts you next to the right person and starts the scene straight away.</p>
      ${keys.map(k => { const M = this.mods[k]; return `<p class="devch"><b>Chapter ${M.META.n}</b></p><div class="devlist">${Object.entries(M.SCENES).map(([id, sc]) => `<button class="btn ghost sm" data-act="scene:${k}:${id}">${esc(sc.title || (id === 'intro' ? 'Priya\u2019s briefing' : id === 'finale' ? 'Chapter finale' : id))}${M.CORE.includes(id) || sc.story ? '' : ' \u00b7 extra'}</button>`).join('')}</div>`; }).join('')}
      <h3>Progress</h3>
      <div class="acts">${keys.map(k => `<button class="btn ghost sm" data-act="done:${k}">Complete chapter ${this.mods[k].META.n}</button>`).join('')}<button class="btn ghost sm" data-act="reset">Reset all progress</button></div>
      <div class="acts"><button class="btn" data-act="close">Close</button></div>`);
    this.busy = false;
    const [cmd, k, id] = act.split(':');
    if (cmd === 'start') this.devStart(k);
    else if (cmd === 'scene') await this.devScene(k, id);
    else if (cmd === 'done') { this.devComplete(k); this.hooks.onSave(this.save); this.hud(); this.toast(`Developer: chapter ${this.mods[k].META.n} complete`); }
    else if (cmd === 'reset') this.hooks.reset();
  }

  // ---------- live floor map ----------
  // A moving map: people walk in real time, you can drag, zoom, tap anyone or anything for details,
  // and ask your character to walk there.
  async openMap() {
    if (!this.running || this.busy || this.waiting || this.choice || this.el.modal.classList.contains('on')) return;
    this.busy = true; this.mapOpen = true;
    const M = this.CH.MAP, SP = this.CH.FEATURE_SPOTS || {}, spots = Object.entries(SP);
    const W = M[0].length * T, H = M.length * T;
    const pr = this.modal(`
      <header class="dh"><div><p class="kicker">Live floor map</p><h2>Level ${this.CH.META.level} \u00b7 ${esc(this.CH.META.floor)}</h2></div>${spots.length ? `<p class="pill">${(this.ch.features || []).length}/${this.CH.FEATURE_COUNT} features</p>` : ''}</header>
      <div class="mapview" id="mapview">
        <canvas id="bigmap" role="img" aria-label="Live map of Level ${this.CH.META.level}. Use the list below the map to find people and places."></canvas>
        <div class="mapctl"><button type="button" class="mc" data-z="1" aria-label="Zoom in">+</button><button type="button" class="mc" data-z="-1" aria-label="Zoom out">\u2212</button><button type="button" class="mc" data-me="1" aria-label="Centre on me">\u25ce</button></div>
      </div>
      <div class="mapinfo" id="mapinfo" aria-live="polite"><p class="small">Tap a person, a feature or the lift for details. Drag to move around, pinch or use + and \u2212 to zoom.</p></div>
      <p class="legend"><span><i class="lg you"></i>You</span><span><i class="lg need"></i>Needs you</span>${spots.length ? '<span><i class="lg feat"></i>Feature to look at</span><span><i class="lg done"></i>Feature seen</span>' : ''}<span><i class="lg lift"></i>Lift</span></p>
      <div class="acts"><button class="btn" data-act="ok">Close map</button></div>`);
    const view = document.getElementById('mapview'), c = document.getElementById('bigmap'), info = document.getElementById('mapinfo');
    const g = c.getContext('2d');
    const cam = { s: 1, ox: 0, oy: 0 }, dpr = Math.min(3, devicePixelRatio || 1);
    let cw = 0, chh = 0, fit = 1, sel = null, open = true;
    const sizeUp = () => {
      const r = c.getBoundingClientRect(); cw = r.width; chh = r.height;
      c.width = Math.round(cw * dpr); c.height = Math.round(chh * dpr);
      fit = Math.min(cw / W, chh / H);
    };
    const clampCam = () => {
      cam.s = Math.max(fit, Math.min(fit * 5, cam.s));
      const mw = W * cam.s, mh = H * cam.s;
      cam.ox = mw <= cw ? (cw - mw) / 2 : Math.min(0, Math.max(cw - mw, cam.ox));
      cam.oy = mh <= chh ? (chh - mh) / 2 : Math.min(0, Math.max(chh - mh, cam.oy));
    };
    const centreOn = (mx, my) => { cam.ox = cw / 2 - mx * cam.s; cam.oy = chh / 2 - my * cam.s; clampCam(); };
    const zoomAt = (f, sx, sy) => { const mx = (sx - cam.ox) / cam.s, my = (sy - cam.oy) / cam.s; cam.s *= f; clampCam(); cam.ox = sx - mx * cam.s; cam.oy = sy - my * cam.s; clampCam(); };
    sizeUp(); cam.s = Math.min(fit * 5, Math.max(fit, fit * 1.9)); centreOn(this.p.px + 8, this.p.py + 8);
    const S = (mx, my) => [cam.ox + mx * cam.s, cam.oy + my * cam.s];
    const cb = !!this.hooks.settings().cb, calm = this.calm();

    // Things you can tap.
    const items = () => {
      const out = [];
      for (const n of this.people()) out.push({ kind: 'person', n, x: n.px + 8, y: n.py + 8, id: n.id });
      for (const [k, v] of spots) out.push({ kind: 'feature', k, v, x: v.x * T + 8, y: v.y * T + 8, id: 'f:' + k });
      for (const o of this.clueSpots()) out.push({ kind: 'clue', o, x: o.x * T + 8, y: o.y * T + 8, id: 'c:' + o.id });
      const ly = M.findIndex(r => r.includes('L'));
      if (ly >= 0) out.push({ kind: 'lift', x: (M[ly].indexOf('L') + 1) * T, y: ly * T + 8, id: 'lift', tx: M[ly].indexOf('L'), ty: ly });
      out.push({ kind: 'you', x: this.p.px + 8, y: this.p.py + 8, id: 'you' });
      return out;
    };
    const describe = it => {
      if (!it) return '';
      const walk = it.kind === 'you' ? '' : '<div class="acts"><button class="btn sm" data-walk="1">Walk here</button></div>';
      if (it.kind === 'you') return `<p><b>You</b> \u00b7 ${esc(this.save.name || '')}</p><p class="small">Level ${this.CH.META.level} \u00b7 ${esc(this.CH.META.floor)}</p>`;
      if (it.kind === 'person') {
        const C = this.CH.CAST[it.n.id] || {}, q = this.quest(it.n.id), held = !q && this.rawQuest(it.n.id);
        const st = q ? `<span class="tag need">Needs you</span> ${esc(this.ref(q).CH.SCENES[this.ref(q).id]?.title || '')}`
          : held && this.questFeatureGate(held) ? '<span class="tag">Later</span> after you\u2019ve looked at the accessibility features'
          : held && this.outOfEnergy() ? '<span class="tag">Later</span> when your energy has refilled' : 'Happy to chat';
        return `<p><b>${esc(C.name || it.n.id)}</b> \u00b7 ${esc(C.role || '')}</p><p class="small">${st}</p>${walk}`;
      }
      if (it.kind === 'feature') {
        const F = this.CH.FEATURES[it.k], seen = (this.ch.features || []).includes(it.k);
        return `<p><b>${esc(F?.title || it.v.name)}</b> ${seen ? '<span class="tag done">Seen</span>' : '<span class="tag feat">Not seen yet</span>'}</p><p class="small">${seen ? 'Helps: ' + esc(F.helps) : 'Walk over and take a look to find out who it helps.'}</p>${walk}`;
      }
      if (it.kind === 'clue') return '<p><b>A clue</b> <span class="tag clue">Unread</span></p><p class="small">A note or desk card. Reading it unlocks a better answer in a conversation.</p>' + walk;
      return '<p><b>Lift</b></p><p class="small">Change floors, or go to the ground floor for your dashboard.</p>' + walk;
    };
    const showInfo = it => { sel = it; info.innerHTML = describe(it) || info.innerHTML; info.querySelector('[data-walk]')?.addEventListener('click', () => { this.autoGo(it); this.el.modal.querySelector('[data-act="ok"]')?.click(); }); };

    // Drawing, every frame while the map is open.
    const label = (boxes, t, x, y, bg, fg, must) => {
      g.font = '600 12px Lexend, system-ui, sans-serif';
      const w = g.measureText(t).width + 10, h = 18;
      for (const [lx, ly] of [[x - w / 2, y - h - 4], [x - w / 2, y + 6], [x + 8, y - h / 2], [x - w - 8, y - h / 2]]) {
        const r = { x: Math.max(2, Math.min(cw - w - 2, lx)), y: Math.max(2, Math.min(chh - h - 2, ly)), w, h };
        if (!must && boxes.some(b => r.x < b.x + b.w && r.x + r.w > b.x && r.y < b.y + b.h && r.y + r.h > b.y)) continue;
        boxes.push(r);
        g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(r.x, r.y, w, h, 9) : g.rect(r.x, r.y, w, h); g.fill();
        g.fillStyle = fg; g.fillText(t, r.x + 5, r.y + 13); return;
      }
    };
    const frame = now => {
      if (!open) return;
      if (Math.abs(c.getBoundingClientRect().width - cw) > 1) { sizeUp(); clampCam(); }
      const t = calm ? 0 : now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = '#16263a'; g.fillRect(0, 0, cw, chh);
      g.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * cam.ox, dpr * cam.oy);
      g.imageSmoothingEnabled = false;
      g.drawImage(this.mapCanvas, 0, 0);
      M.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'L') { g.fillStyle = 'rgba(216,67,47,.35)'; g.fillRect(x * T, y * T, T, T); } }));
      const needs = new Set(this.people().filter(n => this.quest(n.id)).map(n => n.id));
      // people, back to front
      const ppl = this.people().slice().sort((a, b) => a.py - b.py);
      for (const n of ppl) {
        const fr = n.mv ? (Math.floor(n.mv.t / 140) + (n.step || 0)) % 2 : 0;
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(n.px + 3, n.py + 14, 10, 2);
        g.drawImage(n.sprite, ((DIRS[n.dir] || 0) * 2 + fr) * 16, 0, 16, 16, n.px, n.py - 2, 16, 16);
      }
      const p = this.p, pf = p.moving ? (Math.floor(p.moving.t / 90) + p.step) % 2 : 0;
      g.drawImage(this.player, ((DIRS[p.dir] || 0) * 2 + pf) * 16, 0, 16, 16, p.px, p.py - 2, 16, 16);
      // markers in screen space, so they stay crisp at any zoom
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const boxes = [];
      const [yx, yy] = S(p.px + 8, p.py + 8);
      const pulse = calm ? .5 : (Math.sin(t / 260) + 1) / 2;
      g.strokeStyle = `rgba(216,67,47,${.9 - pulse * .6})`; g.lineWidth = 3;
      g.beginPath(); g.arc(yx, yy, 8 * cam.s * .7 + pulse * 10, 0, Math.PI * 2); g.stroke();
      for (const [k, v] of spots) {
        const [x, y] = S(v.x * T + 8, v.y * T + 8), seen = (this.ch.features || []).includes(k);
        const r = Math.max(6, cam.s * 4) * (seen ? 1 : 1 + pulse * .18);
        g.save(); g.translate(x, y - cam.s * 9); g.rotate(Math.PI / 4);
        g.fillStyle = seen ? '#5f8a4d' : cb ? '#0072B2' : '#2f6db0'; g.fillRect(-r, -r, r * 2, r * 2);
        g.lineWidth = 2; g.strokeStyle = '#fff'; g.strokeRect(-r, -r, r * 2, r * 2); g.restore();
        g.fillStyle = '#fff'; g.font = `800 ${Math.round(r * 1.3)}px Lexend, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(seen ? '\u2713' : cb ? 'i' : '!', x, y - cam.s * 9 + 1); g.textAlign = 'start'; g.textBaseline = 'alphabetic';
      }
      for (const o of this.clueSpots()) {
        const [x, y] = S(o.x * T + 8, o.y * T + 2), r = Math.max(6, cam.s * 3.6);
        g.fillStyle = '#f6c443'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.lineWidth = 2; g.strokeStyle = '#14263a'; g.stroke();
        g.fillStyle = '#14263a'; g.font = `800 ${Math.round(r * 1.4)}px Lexend, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x, y + 1); g.textAlign = 'start'; g.textBaseline = 'alphabetic';
      }
      for (const n of ppl) if (needs.has(n.id)) {
        const bob = calm ? 0 : Math.sin(t / 180 + n.x) * 3;
        const [x, y] = S(n.px + 8, n.py - 4), r = Math.max(7, cam.s * 4);
        if (cb) { g.beginPath(); g.moveTo(x, y - r * 1.3 + bob); g.lineTo(x + r, y + r * .6 + bob); g.lineTo(x - r, y + r * .6 + bob); g.closePath(); g.fillStyle = '#E69F00'; }
        else { g.beginPath(); g.arc(x, y + bob, r, 0, Math.PI * 2); g.fillStyle = '#f6c443'; }
        g.fill(); g.lineWidth = 2; g.strokeStyle = '#14263a'; g.stroke();
        g.fillStyle = '#14263a'; g.font = `800 ${Math.round(r * 1.3)}px Lexend, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', x, y + bob + 1); g.textAlign = 'start'; g.textBaseline = 'alphabetic';
      }
      if (sel) {
        const it = items().find(i => i.id === sel.id);
        if (it) { const [x, y] = S(it.x, it.y); g.strokeStyle = '#ffd24d'; g.lineWidth = 3; g.setLineDash([5, 4]); g.beginPath(); g.arc(x, y, Math.max(14, cam.s * 11), 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
      }
      label(boxes, 'You', yx, yy - cam.s * 8, '#d8432f', '#fff', true);
      for (const n of ppl) if (needs.has(n.id)) { const [x, y] = S(n.px + 8, n.py); label(boxes, (this.CH.CAST[n.id]?.name || n.id) + ' needs you', x, y - cam.s * 8, '#f6c443', '#14263a', true); }
      const ly = M.findIndex(r => r.includes('L')); if (ly >= 0) { const [x, y] = S((M[ly].indexOf('L') + 1) * T, ly * T); label(boxes, 'Lift', x, y, '#d8432f', '#fff', true); }
      if (cam.s >= Math.max(fit * 2.4, 2.2)) {
        for (const [k, v] of spots) if (!(this.ch.features || []).includes(k) || cam.s >= fit * 3.2) { const [x, y] = S(v.x * T + 8, v.y * T); label(boxes, v.name, x, y - cam.s * 12, (this.ch.features || []).includes(k) ? 'rgba(95,138,77,.95)' : 'rgba(47,109,176,.95)', '#fff', false); }
      }
      if (cam.s >= Math.max(fit * 3, 2.6)) {
        for (const n of ppl) if (!needs.has(n.id)) { const [x, y] = S(n.px + 8, n.py); label(boxes, this.CH.CAST[n.id]?.name || n.id, x, y - cam.s * 6, 'rgba(20,38,58,.85)', '#fff', false); }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    // Pointer: drag to pan, pinch to zoom, tap to select.
    const pts = new Map(); let moved = 0, pinch = null;
    c.style.touchAction = 'none';
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s }; } });
    c.addEventListener('pointermove', e => {
      const last = pts.get(e.pointerId); if (!last) return;
      const dx = e.clientX - last.x, dy = e.clientY - last.y; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()], r = c.getBoundingClientRect();
        zoomAt((pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d) / cam.s, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); moved += 10;
      } else { cam.ox += dx; cam.oy += dy; clampCam(); moved += Math.abs(dx) + Math.abs(dy); }
    });
    const up = e => {
      const was = pts.size; pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (was === 1 && moved < 8) {
        const r = c.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
        const hitR = Math.max(18, cam.s * 10);
        let best = null, bd = 1e9;
        for (const it of items()) { const [x, y] = S(it.x, it.y), d = Math.hypot(x - sx, y - sy); if (d < hitR && d < bd) { bd = d; best = it; } }
        if (best) showInfo(best);
        else {
          // Tap on empty floor: offer to walk there.
          const mx = Math.floor((sx - cam.ox) / cam.s / T), my = Math.floor((sy - cam.oy) / cam.s / T);
          if (this.walkable(mx, my)) { sel = { id: 'spot', kind: 'spot', x: mx * T + 8, y: my * T + 8, tx: mx, ty: my }; info.innerHTML = '<p><b>This spot</b></p><div class="acts"><button class="btn sm" data-walk="1">Walk here</button></div>'; const it = sel; info.querySelector('[data-walk]').addEventListener('click', () => { this.autoGo(it); this.el.modal.querySelector('[data-act="ok"]')?.click(); }); }
        }
      }
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); const r = c.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    view.querySelectorAll('[data-z]').forEach(b => b.addEventListener('click', () => zoomAt(b.dataset.z === '1' ? 1.35 : 1 / 1.35, cw / 2, chh / 2)));
    view.querySelector('[data-me]').addEventListener('click', () => { centreOn(this.p.px + 8, this.p.py + 8); showInfo(items().find(i => i.kind === 'you')); });
    const keys = e => {
      const k = e.key, step = 40;
      if (k === '+' || k === '=') zoomAt(1.25, cw / 2, chh / 2); else if (k === '-' || k === '_') zoomAt(1 / 1.25, cw / 2, chh / 2);
      else if (k === 'ArrowLeft') cam.ox += step; else if (k === 'ArrowRight') cam.ox -= step; else if (k === 'ArrowUp') cam.oy += step; else if (k === 'ArrowDown') cam.oy -= step;
      else if (k === 'Escape') { this.el.modal.querySelector('[data-act="ok"]')?.click(); return; } else return;
      clampCam(); e.preventDefault(); e.stopPropagation();
    };
    document.addEventListener('keydown', keys, true);
    // A text list of everyone and everything, for keyboard and screen-reader users.
    const list = document.createElement('div'); list.className = 'maplist';
    list.innerHTML = '<p class="small"><b>Find on this floor:</b></p>' + items().filter(i => i.kind !== 'you').map((it, i) => `<button type="button" class="chip" data-i="${i}">${esc(it.kind === 'person' ? (this.CH.CAST[it.n.id]?.name || it.n.id) : it.kind === 'feature' ? it.v.name : it.kind === 'clue' ? 'Clue' : 'Lift')}</button>`).join('');
    info.after(list);
    list.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { const it = items().filter(i => i.kind !== 'you')[+b.dataset.i]; if (it) { centreOn(it.x, it.y); showInfo(it); } }));

    const act = await pr;
    open = false; this.mapOpen = false;
    document.removeEventListener('keydown', keys, true);
    this.busy = false;
    if (this.autoTarget) this.toast(`Walking to ${this.autoTarget.name}. Use the arrows or pad to stop.`);
  }

  // Remember where to walk; the map's "Walk here" button then closes the map.
  autoGo(it) {
    let tx, ty, face = null, name;
    if (it.kind === 'person') { tx = it.n.x; ty = it.n.y; face = it.n; name = this.CH.CAST[it.n.id]?.name || 'them'; }
    else if (it.kind === 'feature') { tx = it.v.x; ty = it.v.y; name = it.v.name; }
    else if (it.kind === 'clue') { tx = it.o.x; ty = it.o.y; name = 'the clue'; }
    else if (it.kind === 'lift') { tx = it.tx; ty = it.ty; name = 'the lift'; }
    else { tx = it.tx; ty = it.ty; name = 'that spot'; }
    this.autoTarget = { tx, ty, face, name, tries: 0, standOn: it.kind === 'spot' };
  }

  // One step of auto-walk: shortest path to a free tile next to the target (or onto it, for a spot).
  autoStep() {
    const A = this.autoTarget, p = this.p;
    if (A.face) { A.tx = A.face.x; A.ty = A.face.y; }
    const goals = A.standOn ? [[A.tx, A.ty]] : Object.values(STEP).map(([dx, dy]) => [A.tx - dx, A.ty - dy]);
    const atGoal = goals.some(([x, y]) => x === p.x && y === p.y);
    if (atGoal) {
      if (!A.standOn) p.dir = Object.entries(STEP).find(([, [dx, dy]]) => p.x + dx === A.tx && p.y + dy === A.ty)?.[0] || p.dir;
      this.autoTarget = null;
      if (!A.standOn) this.toast(this.sub(`You\u2019re next to ${A.name}. ${A.face ? 'Talk to them: {act}.' : 'To look at it, {act}.'}`));
      return null;
    }
    const key = (a, b) => a + ',' + b, prev = { [key(p.x, p.y)]: null }, q = [[p.x, p.y]];
    const goalSet = new Set(goals.map(([x, y]) => key(x, y)));
    let end = null;
    while (q.length) {
      const [a, b] = q.shift();
      if (goalSet.has(key(a, b))) { end = [a, b]; break; }
      for (const [d, [dx, dy]] of Object.entries(STEP)) { const k = key(a + dx, b + dy); if (k in prev || this.solid(a + dx, b + dy)) continue; prev[k] = [a, b, d]; q.push([a + dx, b + dy]); }
    }
    if (!end) { if (++A.tries > 20) { this.autoTarget = null; this.toast('Can\u2019t get there right now. Someone may be in the way.'); } return null; }
    let cur = prev[key(end[0], end[1])], first = null;
    while (cur) { first = cur[2]; cur = prev[key(cur[0], cur[1])]; }
    return first;
  }

  // ---------- quests ----------
  coreLeft(key = this.key) { const c = this.state(key); return this.mods[key].CORE.filter(id => !c.done[id]); }
  locked(o, key) { return o.after === 'all' ? this.coreLeft(key).some(i => i !== o.id) : !!(o.after && !this.state(key).done[o.after]); }
  // Urgent events wait until the floor's features are seen, except ones marked first (they open the chapter).
  pendingUrgent() { const fl = this.featuresLeft(this.key); return this.CH.OBJECTIVES.find(o => o.urgent && (!fl || o.first) && !this.ch.done[o.id] && o.show(this.ch)); }
  rawQuest(id) { return this.CH.quest(id, this.ch, this.coreLeft(), { save: this.save, unlock: this.hooks.unlock(), coreLeft: k => this.coreLeft(k) }); }
  quest(id) {
    const u = this.pendingUrgent(); if (u && u.npc !== id) return null;
    const r = this.rawQuest(id);
    return r && this.questFeatureGate(r) ? null : r;
  }
  // On floors with accessibility features, every feature must be looked at before any quest
  // there (story scenes like Priya's briefings are not held back), and urgent events wait too.
  featuresLeft(key) {
    const M = this.mods[key], st = this.state(key);
    if (!M?.FEATURE_COUNT || !st.flags.briefed || st.complete) return 0;
    return Math.max(0, M.FEATURE_COUNT - (st.features || []).length);
  }
  questFeatureGate(r) {
    const x = this.ref(r);
    if (x.CH.SCENES[x.id]?.story || x.CH.OBJECTIVES.find(o => o.id === x.id)?.first) return 0;
    return this.featuresLeft(x.key);
  }
  ref(r) { const [key, id] = r.includes(':') ? r.split(':') : [this.key, r]; return { key, id, CH: this.mods[key], ch: this.state(key) }; }

  // The chapter the story is currently on: the first one not finished.
  activeKey() { return Object.keys(this.mods).find(k => !this.save[k]?.complete) || this.key; }

  async checkUrgent() {
    const fl = this.featuresLeft(this.key);
    for (const o of this.CH.OBJECTIVES) {
      if (!o.urgent || (fl && !o.first) || this.ch.done[o.id] || !o.show(this.ch)) continue;
      if (this.ch.flags['alert_' + o.id]) continue;
      this.ch.flags['alert_' + o.id] = true;
      const npc = this.npcs.find(n => n.id === o.npc && this.visible(n));
      if (npc) await this.cinematic(npc, o.label); else this.toast(o.label, true);
    }
  }

  async cinematic(npc, label) {
    const was = this.busy;
    this.busy = true; this.held = [];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !!this.hooks.settings().calm;
    this.cine = { t0: performance.now(), tx: npc.px + 8, ty: npc.py + 8, still };
    this.el.screen.classList.add('alert');
    this.toast(label, true);
    await new Promise(r => setTimeout(r, 2650));
    this.cine = null; this.el.screen.classList.remove('alert');
    this.busy = was;
  }

  async interact() {
    const p = this.p, [dx, dy] = STEP[p.dir], tx = p.x + dx, ty = p.y + dy;
    let npc = this.people().find(n => this.occupies(n, tx, ty));
    if (!npc && 'Kk'.includes((this.CH.MAP[ty] || '')[tx])) npc = this.people().find(n => this.occupies(n, tx + dx, ty + dy));
    if (npc?.mv) { npc.x = npc.mv.tx; npc.y = npc.mv.ty; npc.px = npc.x * T; npc.py = npc.y * T; npc.mv = null; }
    this.busy = true;
    try {
      const u = this.pendingUrgent();
      if (u && npc?.id !== u.npc && (npc || this.CH.OBJECTS.some(o => o.x === tx && o.y === ty) || this.CH.FEATURES[(this.CH.MAP[ty] || '')[tx]])) {
        const who = this.CH.CAST[u.npc]?.name || 'Someone';
        await this.say(npc ? this.CH.CAST[npc.id].name : '', npc ? `Not now! ${who} needs help first. Go, I\u2019ll be here.` : `${who} needs help first (${u.where}). Deal with that before anything else.`);
        return;
      }
      if (npc) {
        const q = this.quest(npc.id);
        if (!(npc.id === 'huimin' && q) && !this.pose(npc)) npc.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[p.dir];
        const held = !q && this.rawQuest(npc.id);
        if (held && this.questFeatureGate(held)) {
          const x = this.ref(held), n = x.CH.FEATURE_COUNT, f = (x.ch.features || []).length;
          await this.say(this.CH.CAST[npc.id].name, x.key === this.key
            ? `I could use your help in a bit. First, get to know this floor: look at all ${n} accessibility features (${f} of ${n} so far). They have a blue ! above them.`
            : `I could use your help, but first look at all ${n} accessibility features on Level ${x.CH.META.level} (${f} of ${n} so far).`);
          return;
        }
        const cl = q && this.clueNeeded(q);
        if (cl) { await this.say(this.CH.CAST[cl.who]?.name || '', this.sub(cl.line)); this.toast(this.sub(cl.hint)); }
        else if (q) await this.runScene(q);
        else if (this.key === 'ch1' && !this.ch.flags.briefed) await this.say(this.CH.CAST[npc.id].name, 'Morning! Priya\u2019s looking for you. Her office is at the top left.');
        else {
          const left = this.coreLeft().map(id => this.CH.OBJECTIVES.find(o => o.id === id)).filter(o => !this.locked(o, this.key)).map(o => o.label.toLowerCase());
          const lines = this.CH.LINES[npc.id]?.({ ...this.ch, left: left.slice(0, 2).join(', '), save: this.save }) || [[npc.id, '...']];
          for (const [s, t] of lines) await this.say(this.CH.CAST[s]?.name || '', this.sub(t));
          const tips = this.CH.TIPS?.[npc.id];
          if (tips) { this.tipAt = this.tipAt || {}; const i = this.tipAt[npc.id] || 0; this.tipAt[npc.id] = i + 1; await this.say(this.CH.CAST[npc.id].name, tips[i % tips.length]); }
          const refs = (this.CH.REPLAY[npc.id] || []).filter(r => { const x = this.ref(r); return x.ch.done[x.id]; });
          if (refs.length) await this.offerReplay(refs, this.CH.CAST[npc.id].name);
        }
      } else {
        const obj = this.CH.OBJECTS.find(o => o.x === tx && o.y === ty);
        if (obj) {
          const os = this.CH.OBJECT_SCENES[obj.id];
          if (obj.id === 'lift') await this.lift();
          else if (os && this.ch.flags.briefed && !this.ch.done[os] && !this.ch.flags.complete) await this.runScene(os);
          else {
            const t = this.CH.OBJECT_LINES[obj.id]?.(this.ch);
            if (t) await this.say('', t);
            const f = this.CH.OBJECT_FLAGS[obj.id];
            if (f && !this.ch.flags[f]) { this.ch.flags[f] = true; this.toast('Clue noted. It may unlock a better option later.'); }
            if (os && this.ch.done[os]) await this.offerReplay([os], '');
          }
        } else {
          const F = this.CH.FEATURES, ahead = (this.CH.MAP[ty] || '')[tx], under = this.CH.MAP[p.y][p.x];
          const fc = F[ahead] ? ahead : F[under] ? under : null;
          if (fc) await this.feature(fc);
          else if (ahead === 'P') await this.say('', 'A very healthy plant. Someone here has a green thumb.');
        }
      }
    } finally {
      this.busy = false; this.hideDlg(); this.hud();
    }
  }

  async feature(c) {
    const f = this.CH.FEATURES[c], id = c === 'H' ? 'r' : c;
    const list = this.ch.features || (this.ch.features = []);
    const isNew = !list.includes(id);
    if (isNew) list.push(id);
    if (f.flag && !this.ch.flags[f.flag]) this.ch.flags[f.flag] = true;
    this.ch.flags['feat_' + id] = true;
    this.hideDlg();
    await this.modal(`
      <header class="dh"><div><p class="kicker">Accessibility feature${isNew ? ' \u00b7 new' : ''}</p><h2>${esc(f.title)}</h2></div><p class="pill">${list.length}/${this.CH.FEATURE_COUNT}</p></header>
      ${(ph => ph ? `<figure class="fphoto"><img src="${esc(ph.src)}" alt="Real-life example: ${esc(f.title)}" loading="lazy"><figcaption>Real-life example${ph.credit ? ' \u00b7 ' + esc(ph.credit) : ''}</figcaption></figure>` : '')(featurePhoto(this.key, id))}
      <p class="key">Helps: ${esc(f.helps)}</p>
      <p>${esc(f.text)}</p>
      ${f.flag && isNew ? '<p class="small">Remember this. It may unlock a better option in a conversation.</p>' : ''}
      <div class="acts"><button class="btn" data-act="ok">Got it</button></div>`);
    if (isNew) await this.featureCheck(id);
    if (isNew) this.hooks.onSave(this.save);
    if (isNew && list.length >= this.CH.FEATURE_COUNT) {
      this.toast('All accessibility features found! People on this floor need you now.');
      this.hud();
      setTimeout(() => this.checkUrgent(), 600);
    }
  }

  // One quick question after a new feature, so its purpose sticks. Never blocks progress.
  async featureCheck(id) {
    const F = this.CH.FEATURES, f = F[id];
    const first = h => h.split(',')[0].trim();
    const right = first(f.helps);
    const others = [...new Set(Object.entries(F).filter(([k]) => k !== id && k !== 'H').map(([, x]) => first(x.helps)))].filter(h => h !== right);
    if (others.length < 2) return;
    const pick = others.sort((a, b) => (a + id).length % 3 - (b + id).length % 3).slice(0, 2);
    const opts = [right, ...pick].map(t => ({ t, ok: t === right }));
    for (let i = opts.length - 1; i > 0; i--) { const j = (id.charCodeAt(0) + i * 7) % (i + 1); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    const i = await this.choose(`Quick check: who does the ${f.title.toLowerCase()} help most?`, opts.map(o => o.t));
    await this.say('', opts[i].ok ? `That\u2019s right. It helps ${f.helps.charAt(0).toLowerCase() + f.helps.slice(1)}.` : `Not quite. The ${f.title.toLowerCase()} mainly helps ${right.charAt(0).toLowerCase() + right.slice(1)}.`);
    this.hideDlg();
  }

  async offerReplay(refs, name) {
    const i = await this.choose(`Try this moment again${name ? ' with ' + name : ''}? Your best score is kept.`, [...refs.map(r => { const x = this.ref(r); return 'Replay: ' + x.CH.SCENES[x.id].title; }), 'Not now']);
    if (i < refs.length) await this.runScene(refs[i]);
  }

  // ---------- lift ----------
  async lift() {
    const floors = Object.keys(this.mods).map(k => ({ key: k, M: this.mods[k].META })).sort((a, b) => b.M.level - a.M.level);
    const opts = floors.map(f => `Level ${f.M.level} \u00b7 ${f.M.floor}${f.key === this.key ? ' (you are here)' : this.canVisit(f.key) ? '' : ' (locked)'}`);
    opts.push('Ground floor \u00b7 Dashboard (saves your progress)', 'Stay here');
    const i = await this.choose('The lift is here. Where to?', opts);
    if (i === opts.length - 1) return;
    if (i === opts.length - 2) {
      this.leaving = true;
      this.ch.pos = { ...this.CH.START };
      this.hooks.onSave(this.save);
      await this.liftRide(this.CH.META.level, 0, 'Ground floor \u00b7 Dashboard');
      this.hooks.onExit();
      return;
    }
    const f = floors[i];
    if (f.key === this.key) return;
    if (!this.canVisit(f.key)) { await this.say('', `The lift won\u2019t stop at Level ${f.M.level} yet. Priya on Level 6 has your next assignment.`); return; }
    this.ch.pos = { ...this.CH.START };
    this.hideDlg();
    await this.liftRide(this.CH.META.level, f.M.level, `Level ${f.M.level} \u00b7 ${f.M.floor}`, () => this.enterFloor(f.key, true));
    this.hooks.onSave(this.save);
  }

  calm() { return !!this.hooks.settings().calm || matchMedia('(prefers-reduced-motion: reduce)').matches; }
  fx() {
    if (!this.fxEl) { this.fxEl = document.createElement('div'); this.fxEl.className = 'fxlayer'; this.el.screen.appendChild(this.fxEl); }
    return this.fxEl;
  }
  wait(ms) { return new Promise(r => setTimeout(r, ms)); }
  clearFx() { const box = this.fx(); while (box.firstChild) box.firstChild.remove(); }

  // Lift doors close, the floor counter ticks over, then the doors open on the new floor.
  // With calmer effects on, it's a simple fade to black and back.
  async liftRide(from, to, label, swap) {
    const box = this.fx(), ground = to === 0;
    let done; this.transition = new Promise(r => { done = r; });
    this.busy = true;
    if (this.calm()) {
      box.innerHTML = '<div class="fadefx"></div>';
      await this.wait(20); box.firstChild.classList.add('on'); await this.wait(380);
      if (swap) swap();
      if (!ground) { box.firstChild.classList.remove('on'); await this.wait(380); this.clearFx(); }
    } else {
      const up = to > from, steps = [];
      for (let n = from; up ? n <= to : n >= to; n += up ? 1 : -1) steps.push(n);
      box.innerHTML = `<div class="liftfx"><div class="door l"></div><div class="door r"></div><div class="lift-ind"><span class="arrow">${up ? '\u25b2' : '\u25bc'}</span><b>${from}</b><small>${label}</small></div></div>`;
      const lf = box.firstChild, num = lf.querySelector('b');
      await this.wait(30); lf.classList.add('closing'); await this.wait(480);
      for (const n of steps.slice(1)) { num.textContent = n === 0 ? 'G' : n; await this.wait(260); }
      await this.wait(250);
      if (swap) swap();
      if (!ground) { lf.classList.remove('closing'); await this.wait(500); this.clearFx(); }
    }
    this.busy = false;
    done(); this.transition = null;
  }

  // The ending: the TRI Award rises out of a burst of light, with confetti.
  async awardReveal() {
    const calm = this.calm();
    const sv = JSON.parse(JSON.stringify(this.save));
    for (const k of Object.keys(sv)) if (/^ch\d+$/.test(k) && sv[k]?.flags?.complete) sv[k].complete = true;
    const cert = this.hooks.certificate ? this.hooks.certificate(sv) : '';
    const box = document.createElement('div');
    box.className = 'awardfx' + (calm ? ' still' : '');
    const colours = ['#f2c94c', '#2f6db0', '#e0563f', '#5aa86e', '#ffffff', '#e9a23b'];
    const bits = calm ? '' : Array.from({ length: 70 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${colours[i % colours.length]};animation-delay:${1.6 + (i % 14) * 0.12}s;animation-duration:${2.6 + (i % 5) * 0.5}s;--r:${(i * 53) % 360}deg"></i>`).join('');
    box.innerHTML = `<div class="aw-rays"></div><div class="aw-confetti">${bits}</div>
      <div class="aw-stage" role="dialog" aria-modal="true" aria-label="The TRI Award">
        <p class="aw-k">Congratulations, ${esc(this.save.name || '')}!</p>
        <div class="aw-cert">${cert}</div>
        <p class="aw-t">You\u2019ve earned the TRI Award.</p>
        <button class="btn aw-ok" type="button">Continue</button>
      </div>`;
    document.body.appendChild(box);
    this.el.live.textContent = 'Congratulations! You have earned the TRI Award.';
    await this.wait(30); box.classList.add('on');
    await new Promise(res => {
      const btn = box.querySelector('.aw-ok');
      setTimeout(() => btn.focus({ preventScroll: true }), calm ? 300 : 3200);
      const done = () => { document.removeEventListener('keydown', key, true); res(); };
      const key = e => { if (['Enter', ' ', 'z', 'Z', 'Escape'].includes(e.key) && box.classList.contains('ready')) { e.preventDefault(); e.stopPropagation(); done(); } };
      setTimeout(() => box.classList.add('ready'), calm ? 300 : 3000);
      btn.addEventListener('click', done);
      document.addEventListener('keydown', key, true);
    });
    box.classList.add('out'); await this.wait(400); box.remove();
  }

  // Title card shown the first time you reach a chapter.
  async chapterCard(M) {
    const box = this.fx();
    box.innerHTML = `<div class="chapcard${this.calm() ? ' still' : ''}" role="status"><div><p class="cc-k">Chapter ${M.n}</p><p class="cc-t">${esc(M.title)}</p><span class="cc-line"></span><p class="cc-l">Level ${M.level} \u00b7 ${esc(M.floor)}</p></div></div>`;
    this.el.live.textContent = `Chapter ${M.n}: ${M.title}. Level ${M.level}, ${M.floor}.`;
    await this.wait(2300);
    if (box.firstChild) box.firstChild.classList.add('out');
    await this.wait(450);
    this.clearFx();
  }

  fade() { this.el.screen.classList.add('fade'); return new Promise(r => setTimeout(r, 450)); }

  // Energy carries across chapters, like Trust, Respect and Inclusion.
  energy() { return energyNow(this.save); }
  outOfEnergy() { return energyNow(this.save) <= 0 && !this.hooks.unlock?.(); }
  refillText() { const ms = energyWait(this.save), m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60; return `${m}:${String(s).padStart(2, '0')}`; }

  touch() { return matchMedia('(hover: none)').matches; }
  sub(t) {
    const touch = this.touch();
    return String(t).replace(/\{name\}/g, this.save.name)
      .replace(/\{act\}/g, touch ? 'tap Talk' : 'press Z')
      .replace(/\{move\}/g, touch ? 'Move with the arrow pad.' : 'Move with the arrow keys or WASD.')
      .replace(/\{talk\}/g, touch ? 'Tap Talk to talk to people and read things.' : 'Press Z or Enter to talk to people and read things.');
  }
  who(id) { return id === 'you' ? this.save.name : (this.CH.CAST[id]?.name || ''); }

  // ---------- scenes ----------
  // After an escort, walk the person to a spot where they won't block anyone.
  routeTo(n, x, y) {
    const key = (a, b) => a + ',' + b, prev = { [key(n.x, n.y)]: null }, q = [[n.x, n.y]], p = this.p;
    const blocked = (a, b) => !this.walkable(a, b) || (p.x === a && p.y === b) || this.people().some(o => o !== n && this.occupies(o, a, b));
    while (q.length) {
      const [a, b] = q.shift(); if (a === x && b === y) break;
      for (const [d, [dx, dy]] of Object.entries(STEP)) { const k = key(a + dx, b + dy); if (k in prev || blocked(a + dx, b + dy)) continue; prev[k] = [a, b, d]; q.push([a + dx, b + dy]); }
    }
    let cur = prev[key(x, y)];
    if (cur === undefined) return;
    const route = [];
    while (cur) { route.unshift(cur[2]); cur = prev[key(cur[0], cur[1])]; }
    n.route = route; n.goal = { x, y }; n.stuck = 0;
  }

  // After an escort, walk the person to a spot where they won't block anyone.
  routeSettles() {
    for (const { n, x, y } of this.settles || []) this.routeTo(n, x, y);
    this.settles = [];
  }

  async runScene(r) {
    const ctx = this.ref(r), { id, CH, ch } = ctx;
    const sc = CH.SCENES[id];
    if (!sc.story && this.outOfEnergy()) {
      await this.say('', `You\u2019re out of energy. Take a short break: it refills in ${this.refillText()}. You can still walk around and look at the accessibility features.`);
      this.hideDlg(); return;
    }
    const res = { pts: 0, max: 0, fx: { t: 0, r: 0, i: 0, e: 0 }, qs: [] };
    if (sc.alarm) this.el.screen.classList.add('alarm');
    const out = await this.runNodes(sc.nodes, res, ctx);
    this.el.screen.classList.remove('alarm');
    if (out === 'abort') {
      const who = sc.nodes.find(n => n.s && n.s !== 'you')?.s;
      if (who) await this.say(this.who(who), 'No rush. We\u2019ll be right here.');
      this.hideDlg();
      this.toast(this.sub(sc.abortTip || 'Take a look around, then come back.'));
      return;
    }
    if (id === 'huimin') { const hm = this.npcs.find(n => n.id === 'huimin'); if (hm) hm.dir = 'down'; }
    if (!sc.story) {
      const first = !ch.answers[id];
      const old = ch.done[id], rec = { pts: res.pts, max: res.max, fx: res.fx, bonus: !!sc.bonus };
      res.replay = !!old; res.keptOld = !!old && rec.pts < old.pts;
      if (!res.keptOld) ch.done[id] = rec;
      ch.energy = this.energy();
      if (first) ch.answers[id] = res.qs.map(q => q.best ? 1 : 0);
      this.save.notes = this.save.notes || [];
      const newNote = !this.save.notes.includes(id);
      if (newNote) this.save.notes.push(id);
      this.ch.pos = { x: this.p.x, y: this.p.y, dir: this.p.dir };
      this.hooks.onSave(this.save);
      this.hideDlg();
      await this.debrief(sc, id, res, newNote, ctx);
      if (sc.next) { await this.runScene(ctx.key + ':' + sc.next); return; }
    }
    if (id === 'finale') {
      ch.complete = true;
      this.hooks.onSave(this.save);
      this.hideDlg();
      await this.results(ctx);
    }
    this.hooks.onSave(this.save);
    this.routeSettles();
    await this.checkUrgent();
  }

  async runNodes(nodes, res, ctx) {
    const ch = ctx.ch;
    for (const n of nodes) {
      if (n.ifnot && ch.flags[n.ifnot]) continue;
      if (n.set) { ch.flags[n.set] = true; continue; }
      if (n.award) { await this.awardReveal(); continue; }
      if (n.s) { await this.say(this.who(n.s), this.sub(n.t), n.s === 'you'); continue; }
      if (n.n) { await this.say('', this.sub(n.n)); continue; }
      if (n.push) { await this.startTask('push', n.push); continue; }
      if (n.escort) { await this.startTask('escort', n.escort); continue; }
      if (n.use) { await this.startTask('use', n.use); continue; }
      if (n.q) {
        const opts = n.o.filter(o => !o.needs || ch.flags[o.needs]);
        const i = await this.choose(this.sub(n.q), opts.map(o => this.sub(o.t)), n.read);
        const o = opts[i];
        if (o.abort) return 'abort';
        if (!n.free) {
          const max = Math.max(...n.o.filter(x => !x.abort).map(score)), s = score(o);
          res.pts += s; res.max += max;
          for (const k of ['t', 'r', 'i', 'e']) res.fx[k] += o.fx?.[k] || 0;
          // Energy: weak answers (under half the best score) tire you out; best answers give a little back.
          const de = (o.fx?.e || 0) + (max > 0 && s < max / 2 ? ENERGY.weak : s === max ? ENERGY.best : 0);
          if (de) {
            const before = energyNow(this.save), after = spendEnergy(this.save, de);
            if (after !== before) this.toast(after <= 0 ? 'Out of energy! Finish this conversation, then take a 10-minute break.' : `Energy ${after > before ? '+' : ''}${after - before}`, after <= 0);
            this.hud();
          }
          const bests = n.o.filter(x => !x.abort && score(x) === max);
          res.qs.push({ q: this.sub(n.q), pick: o, best: s === max, bests, missedClue: s !== max && bests.some(b => b.needs && !ch.flags[b.needs]) });
        }
        if (o.then && await this.runNodes(o.then, res, ctx) === 'abort') return 'abort';
      }
    }
  }

  // ---------- dialogue UI ----------
  say(who, text, isYou) {
    const el = this.el;
    el.dlg.classList.add('on'); el.choices.innerHTML = ''; el.choices.hidden = true;
    el.who.textContent = who || ''; el.who.hidden = !who;
    el.dlg.classList.toggle('you', !!isYou); el.dlg.classList.toggle('narr', !who);
    el.more.hidden = true;
    const instant = this.hooks.settings().instant || matchMedia('(prefers-reduced-motion: reduce)').matches;
    return new Promise(res => {
      let i = instant ? text.length : 0, timer;
      const paint = () => { el.text.textContent = text.slice(0, i); };
      const finish = () => { clearInterval(timer); i = text.length; paint(); el.more.hidden = false; };
      paint();
      if (instant) finish(); else timer = setInterval(() => { i += 2; paint(); if (i >= text.length) finish(); }, 22);
      el.live.textContent = (who ? who + ': ' : '') + text;
      this.waiting = () => { if (i < text.length) { finish(); return; } clearInterval(timer); this.waiting = null; res(); };
    });
  }

  choose(prompt, opts, read) {
    const el = this.el;
    el.dlg.classList.add('on'); el.dlg.classList.remove('you'); el.dlg.classList.toggle('narr', true);
    el.who.hidden = !read; el.who.textContent = read ? 'Read the situation' : '';
    el.text.textContent = prompt; el.more.hidden = true;
    el.live.textContent = prompt;
    el.choices.hidden = false;
    el.choices.innerHTML = opts.map((t, i) => `<button type="button" class="opt" id="opt${i}" data-i="${i}">${esc(t)}</button>`).join('');
    return new Promise(res => {
      this.choice = { n: opts.length, focus: 0, res };
      el.choices.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => this.pick(+b.dataset.i)));
      this.moveChoice(0);
    });
  }
  moveChoice(d) {
    const c = this.choice; if (!c) return;
    c.focus = (c.focus + d + c.n) % c.n;
    const bs = this.el.choices.querySelectorAll('.opt');
    bs.forEach((b, i) => b.classList.toggle('sel', i === c.focus));
    bs[c.focus]?.focus({ preventScroll: true });
    bs[c.focus]?.scrollIntoView({ block: 'nearest' });
  }
  pick(i) {
    const c = this.choice; if (!c) return;
    this.choice = null; this.el.choices.innerHTML = ''; this.el.choices.hidden = true;
    c.res(i);
  }
  hideDlg() { if (!this.waiting && !this.choice) { this.el.dlg.classList.remove('on'); this.el.text.textContent = ''; this.el.who.hidden = true; this.el.more.hidden = true; } }

  toast(t, urgent) {
    const d = document.createElement('div'); d.className = 'toast' + (urgent ? ' urgent' : ''); d.textContent = t;
    if (urgent) d.setAttribute('role', 'alert');
    this.el.screen.appendChild(d); setTimeout(() => d.remove(), urgent ? 3500 : 2200);
  }

  modal(html) {
    const m = this.el.modal;
    m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    m.classList.add('on');
    return new Promise(res => {
      m.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => { m.classList.remove('on'); m.innerHTML = ''; res(b.dataset.act); }));
      m.querySelector('[data-act]')?.focus();
    });
  }

  async debrief(sc, id, res, newNote, ctx) {
    const note = ctx.CH.NOTES[id];
    const pct = res.max ? Math.round(Math.max(0, res.pts) / res.max * 100) : 0;
    const rows = res.qs.map(q => `
      <li class="${q.best ? 'ok' : 'miss'}">
        <span class="mk" aria-label="${q.best ? 'Strongest choice' : 'Could be stronger'}">${q.best ? '\u2713' : '\u2715'}</span>
        <div><p>${esc(this.sub(q.pick.t))}</p>
        ${q.best ? '' : `<p class="alt">Better: ${esc(this.sub(q.bests[0].t))}${q.missedClue ? ' <em>(unlocked by a clue on the floor)</em>' : ''}</p>`}
        <details><summary>Why</summary><p>${esc((q.best ? q.pick.why : q.bests[0].why) || '')}</p></details></div>
      </li>`).join('');
    await this.modal(`
      <header class="dh"><div><p class="kicker">${sc.bonus ? 'Extra moment' : res.replay ? 'Replay' : 'Debrief'}</p><h2>${esc(sc.title)}</h2></div><p class="pill">${pct}%</p></header>
      <p class="key">${esc(sc.key || '')}</p>
      <ul class="qs">${rows}</ul>
      ${res.keptOld ? '<p class="small">Your earlier, higher score is kept.</p>' : ''}
      ${note && newNote ? `<p class="small">New field note: <b>${esc(note.title)}</b>. Read it on your dashboard.</p>` : ''}
      <div class="acts"><button class="btn" data-act="ok">Continue</button></div>`);
  }

  async results(ctx) {
    const s = this.hooks.summary(this.save), c = s.byCh[ctx.key], M = ctx.CH.META;
    const tired = s.energy < 50;
    const act = await this.modal(`
      <header><p class="kicker">Chapter ${M.n} complete</p><h2>${esc(M.title)}</h2>
      <p class="stars" aria-label="${c.stars} of 3 stars">${[1, 2, 3].map(i => `<span class="${i <= c.stars ? 'on' : ''}">\u2605</span>`).join('')}</p></header>
      <div class="meters"><div><span>Chapter score</span><b>${c.pct}%</b></div>${[['Trust', 't'], ['Respect', 'r'], ['Inclusion', 'i']].map(([l, k]) => `<div><span>${l}</span><span class="meter" role="meter" aria-label="${l}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.level[k] ?? 0}"><i style="width:${s.level[k] ?? 0}%"></i></span></div>`).join('')}</div>
      <p class="key">Your play style: ${esc(s.type.name)}. Next: ${esc(M.next)}. ${tired ? 'Your energy ran low: teach, then step back.' : 'You kept your own energy up too.'}</p>
      <p class="small">${M.n === 1 ? 'Priya has your next assignment. Talk to her again when you\u2019re ready.' : 'Talk to anyone again to replay a moment and raise your score.'}</p>
      <div class="acts"><button class="btn" data-act="stay">Keep playing</button><button class="btn ghost" data-act="home">Back to dashboard</button></div>`);
    if (act === 'home') { this.leaving = true; this.ch.pos = { ...this.CH.START }; this.hooks.onExit(); }
  }

  // ---------- HUD ----------
  hud() {
    const A = this.activeKey(), AM = this.mods[A], ach = this.state(A);
    const c = this.hooks.summary(this.save);
    const left = this.coreLeft(A).length;
    const feats = this.CH.FEATURE_COUNT ? `<span>Features ${(this.ch.features || []).length}/${this.CH.FEATURE_COUNT}</span>` : '';
    clearTimeout(this.hudTick);
    if (c.energy <= 0 && c.energyRefill) this.hudTick = setTimeout(() => this.hud(), 1000);
    this.el.hud.innerHTML = `<span>Ch ${AM.META.n}: ${AM.CORE.length - left}/${AM.CORE.length} moments</span>${[['Trust', 't'], ['Respect', 'r'], ['Inclusion', 'i']].map(([l, k]) => `<span class="hb" title="${l}" aria-label="${l}: ${c.level[k] ?? 0} of 100">${l[0]}<i><b style="width:${c.level[k] ?? 0}%"></b></i></span>`).join('')}${c.energy <= 0 && c.energyRefill ? `<span class="hb en out" role="timer">Out of energy \u00b7 refills in ${this.refillText()}</span>` : `<span class="hb en" aria-label="Energy: ${c.energy} of 100">Energy<i><b style="width:${c.energy}%"></b></i><em class="hbn">${c.energy}</em></span>`}${feats}`;
    const list = ach.flags.briefed ? AM.OBJECTIVES.filter(o => !o.show || o.show(ach)) : [{ id: 'x', label: A === 'ch1' ? 'See Priya in her office' : 'Get your next assignment from Priya', where: AM.META.meet, level: 6 }];
    const extra = A !== 'ch1' ? this.mods.ch1.OBJECTIVES.filter(o => o.urgent && o.show(this.state('ch1')) && !this.state('ch1').done[o.id]) : [];
    const row = (o, key) => {
      const st = this.state(key), locked = this.locked(o, key), lvl = o.level || this.mods[key].META.level;
      return `<li class="${st.done[o.id] ? 'done' : locked ? 'locked' : ''}${o.urgent && !st.done[o.id] ? ' urgent' : ''}"><b>${esc(o.label)}</b><span>${locked ? 'Later' : `Level ${lvl} \u00b7 ${esc(o.where)}`}</span></li>`;
    };
    const fl = this.featuresLeft(A), FM = this.mods[A];
    const firstRow = fl ? `<li class="urgent"><b>First: look at every accessibility feature (${FM.FEATURE_COUNT - fl} of ${FM.FEATURE_COUNT})</b><span>Level ${FM.META.level} \u00b7 blue ! markers. Quests and urgent events wait until you\u2019re done.</span></li>` : '';
    this.el.tasks.innerHTML = `<h3>Chapter ${AM.META.n}: ${esc(AM.META.title)}</h3><ul>${firstRow}${list.map(o => row(o, A)).join('')}${extra.map(o => row(o, 'ch1')).join('')}</ul>${this.CH.FEATURE_COUNT ? `<p class="exit">Accessibility features found on this floor: ${(this.ch.features || []).length} of ${this.CH.FEATURE_COUNT}.</p>` : ''}<p class="exit">Use the lift to change floors or go to your dashboard. Talk to anyone again to replay a moment.</p>`;
  }
  toggleTasks() { this.el.tasks.classList.toggle('on'); }
}

function fmt(v) { return (v > 0 ? '+' : '') + v; }
