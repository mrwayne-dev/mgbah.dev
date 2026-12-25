/**
 * snow.js: December on the site.
 *
 * Flakes fall, settle on buttons and cards, and the cursor or a finger clears
 * them. Push along an edge and the snow rolls into a ball that grows. Drag a
 * ball sideways to roll it, up to lift it, and let go over another to stack a
 * snowman. A ball only leaves its ledge when somebody picks it up.
 *
 * Three layers, so scrolling stays smooth:
 *   .snow__sky    one canvas, fixed to the window: flakes and powder
 *   .snow__page   settled snow and balls, placed on the page so they scroll with it
 *   .snow__fixed  settled snow on things that never scroll (nav, chat button)
 *
 * app.js loads this file from 1 December to 6 January only.
 */

// What snow can sit on, and how deep it gets in px.
const EDGES = [
  ['.nav.scrolled .nav__inner', 7],
  ['.btn, .ch-link, .fab__trigger, .testimonials-btn, .work-carousel__arrow, .way__copy, .footer__social-link', 9],
  ['.footer__form-input, .footer__form-textarea, .ops__tile', 6],
  ['.deck, .case, .testimonial-card, .cta-banner, .about-strip__image-frame, .about-portrait__image, .hp, .work-carousel__slide-media, .project-card, .brk, .pp, .vf__doc, .dev, .tile', 24],
  ['#site-footer', 28],
];
const ALL = EDGES.map(e => e[0]).join(',');

const STEP    = 3;      // px between two columns of settled snow
const PAD     = 12;     // room round a drift for its soft edge
const REACH   = 15;     // how much snow the cursor clears
const GRAVITY = 800;    // for snowballs; they are light
const BALL_MAX = 27;
const ROLL    = 240;    // the fastest a pushed ball rolls, px a second
const DRAG    = 320;    // the same for one that is held
const STORE   = 'snow';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (a, b) => a + Math.random() * (b - a);

/** Soft bumps between 0 and 1. */
function bumps(x, seed) {
  const at = i => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), f = x - i;
  return at(i) + (at(i + 1) - at(i)) * f * f * (3 - 2 * f);
}

let running = false, raf = 0, last = 0, started = 0;
let root, sky, ctx, pageLayer, fixedLayer, button;
let W = 0, H = 0, dpr = 1, scroll = 0, slow = 0, quality = 1;
let flakes = [], powder = [], balls = [], edges = new Map(), near = new Set();
let sprites = null, frame = 0, fell = 0;
let watcher, changes, scanTimer = 0, off;

// The cursor, in page coordinates.
const hand = { x: -1e4, y: -1e4, px: -1e4, py: -1e4, vx: 0, vy: 0, cx: -1e4, cy: -1e4, on: false, kept: 0, touch: false, rail: null, ball: null, dir: 0, idle: 0 };

// ── Settled snow ────────────────────────────────────────────────────────────

class Edge {
  constructor(el, depth) {
    this.el = el;
    this.depth = depth;
    this.seed = Math.random() * 100;
    this.fixed = !!el.closest('.nav, .fab');
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'snow__drift';
    this.ctx = this.canvas.getContext('2d');
    this.w = 0;
    this.seen = 0;
    this.shown = false;
    this.steady = 0;
    // Carousels clip their cards sideways, so the snow has to be clipped too.
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (getComputedStyle(p).overflowX !== 'visible') { this.frame = p; break; }
    }
    (this.fixed ? fixedLayer : pageLayer).append(this.canvas);
  }

  /** Column heights for the current width. Snow already there is stretched to fit. */
  shape(w, radius) {
    const old = this.h, n = Math.max(4, Math.round(w / STEP) + 1);
    this.w = w;
    this.n = n;
    this.words = this.fixed ? [] : wordsAbove(this.el);
    this.h = new Float32Array(n);
    this.cap = new Float32Array(n);
    this.base = new Float32Array(n);
    this.lip = new Float32Array(n);
    let max = 0;
    const r = Math.min(radius, w / 2, this.el.offsetHeight / 2), wide = w > 260;
    for (let i = 0; i < n; i++) {
      const x = i * w / (n - 1), d = Math.min(x, w - x);
      let hold = smooth(0, 9, d);
      if (d < r) {
        // Round corners: follow the curve, and hold nothing where it gets steep.
        const k = (r - d) / r, flat = Math.sqrt(1 - k * k);
        this.base[i] = r * (1 - flat);
        hold = smooth(0.52, 0.95, flat);
      }
      const roll = wide ? 0.5 + 0.5 * bumps(x / 74, this.seed) : 0.78 + 0.22 * Math.sin(Math.PI * i / (n - 1));
      const deep = clamp(this.gap(x, 14) - 5, 0, this.depth);
      max = Math.max(max, deep);
      this.cap[i] = deep * hold * roll * (0.93 + 0.07 * bumps(x / 9, this.seed + 7));
      this.lip[i] = 0.25 + 0.75 * bumps(x / 13, this.seed + 3);
      if (old) this.h[i] = Math.min(this.cap[i], old[Math.round(i * (old.length - 1) / (n - 1))]);
    }
    this.max = max;
    this.round = r;
    const drop = r * 0.5;
    this.top = max * 1.25 + 6;
    this.ch = this.top + drop + 12;
    const q = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.ceil((w + PAD * 2) * q);
    this.canvas.height = Math.ceil(this.ch * q);
    this.canvas.style.width = `${w + PAD * 2}px`;
    this.canvas.style.height = `${this.ch}px`;
    this.ctx.setTransform(q, 0, 0, q, 0, 0);
    this.dirty = true;
  }

  /** Free height above this point before the nearest words. */
  gap(x, side) {
    let g = 80;
    for (const [a, b, h] of this.words) if (x > a - side && x < b + side) g = Math.min(g, h);
    return g;
  }

  /** Short ledges hold little snow, so there it packs into more ball. */
  gain() { return clamp(640 / this.w, 0.85, 1.7); }

  /** The biggest ball that stays clear of the words above a page x. */
  fits(x) { return clamp((this.gap(x - this.x, BALL_MAX) - 6) / 2, 8, BALL_MAX); }

  /** Follow the element. Reads only; place() writes. */
  measure() {
    const r = this.el.getBoundingClientRect();
    this.rw = r.width;
    this.vx = r.left;
    this.vy = r.top;
    if (this.frame) { const f = this.frame.getBoundingClientRect(); this.cut = [Math.max(0, f.left - r.left), Math.max(0, r.right - f.right)]; }
  }

  place(dt) {
    this.dx = 0;
    if (Math.abs(this.rw - this.w) > 1) {          // resizing: wait until it settles
      this.steady = this.rw === this.lastW ? this.steady + dt : 0;
      this.lastW = this.rw;
      this.show(false);
      if (this.steady > 0.12 && this.rw > 20) this.shape(this.rw, parseFloat(getComputedStyle(this.el).borderTopLeftRadius) || 0);
      return;
    }
    const x = this.vx, y = this.fixed ? this.vy : this.vy + scroll;
    if (x !== this.x || y !== this.y) {
      this.dx = this.x === undefined ? 0 : x - this.x;
      this.x = x;
      this.y = y;
      this.canvas.style.transform = `translate(${x - PAD}px, ${y - this.top}px)`;
    }
    if (this.frame) {
      const c = this.cut.map(Math.round).join();
      if (c !== this.cutKey) { this.cutKey = c; this.canvas.style.clipPath = `inset(0 ${this.cut[1] ? this.cut[1] + PAD : 0}px 0 ${this.cut[0] ? this.cut[0] + PAD : 0}px)`; }
    }
    // Hidden, faded out or covered by something else: no snow over it.
    if ((frame + (this.seed | 0)) % 8 === 0) this.show(this.max > 2 && visible(this));
  }

  show(yes) {
    if (yes === this.shown) return;
    this.shown = yes;
    this.canvas.classList.toggle('is-on', yes);
  }

  /** Column under a page x, or -1. */
  col(x) {
    const i = Math.round((x - this.x) / this.w * (this.n - 1));
    return i < 0 || i >= this.n ? -1 : i;
  }

  /** Where something resting at this x would sit. */
  surface(x, sink = 0) {
    const i = clamp(Math.round((x - this.x) / this.w * (this.n - 1)), 0, this.n - 1);
    return this.y + this.base[i] - this.h[i] * (1 - sink);
  }

  grow(amount) {
    for (let i = 0; i < this.n; i++) {
      const c = this.cap[i];
      if (c > 0.5) this.h[i] += Math.max(0, amount * (0.5 + bumps(i / 5, this.seed + 11)) * (1 - this.h[i] / c));
    }
    this.dirty = true;
  }

  /** Drop some snow at x. What does not fit is lost. */
  add(x, volume, spread = 6) {
    const m = this.col(x);
    if (m < 0) return;
    const k = Math.ceil(spread * 2.4 / STEP), peak = volume / (spread * 2.5);
    for (let i = Math.max(0, m - k); i <= Math.min(this.n - 1, m + k); i++) {
      const g = Math.exp(-(((i - m) * STEP) ** 2) / (2 * spread * spread));
      this.h[i] = Math.min(this.cap[i] * 1.25, this.h[i] + peak * g);
    }
    this.dirty = true;
  }

  /** Clear a round bite at (cx, cy). Returns how much came off. */
  bite(cx, cy, r) {
    let out = 0;
    const a = Math.max(0, Math.floor((cx - r - this.x) / this.w * (this.n - 1))), b = Math.min(this.n - 1, Math.ceil((cx + r - this.x) / this.w * (this.n - 1)));
    for (let i = a; i <= b; i++) {
      if (this.h[i] < 0.2) continue;
      const dx = this.x + i * this.w / (this.n - 1) - cx;
      if (Math.abs(dx) >= r) continue;
      const s = Math.sqrt(r * r - dx * dx), floor = this.y + this.base[i], top = floor - this.h[i];
      if (cy + s < top || cy - s > floor + 3) continue;
      const left = clamp(floor - (cy + s), 0, this.h[i]);
      out += (this.h[i] - left) * STEP;
      this.h[i] = left;
    }
    if (out) this.dirty = this.loose = true;
    return out;
  }

  /** Steep sides slide until they are gentle enough to hold. */
  slump() {
    let moved = false;
    for (let i = 1; i < this.n; i++) {
      const d = this.h[i] - this.h[i - 1], limit = STEP * 1.5;
      if (Math.abs(d) > limit) {
        const m = (Math.abs(d) - limit) * 0.32 * Math.sign(d);
        this.h[i] -= m;
        this.h[i - 1] += m;
        moved = true;
      }
    }
    this.loose = moved;
    if (moved) this.dirty = true;
  }

  /** A click on the thing underneath knocks most of it off. */
  shake() {
    let all = 0;
    for (let i = 0; i < this.n; i++) {
      const take = this.h[i] * rnd(0.72, 1);
      all += take * STEP;
      if (take > 1.5 && Math.random() < 0.34) puff(this.x + i * STEP, (this.fixed ? this.y + scroll : this.y) + this.base[i] - this.h[i] / 2, rnd(-60, 60), rnd(-150, -30), 1);
      this.h[i] -= take;
    }
    this.dirty = true;
    return all;
  }

  draw() {
    this.dirty = false;
    const c = this.ctx, { h, base, lip, n } = this, dx = this.w / (n - 1);
    c.clearRect(0, 0, this.w + PAD * 2, this.ch);
    let i = 0;
    while (i < n) {
      while (i < n && h[i] < 0.35) i++;
      if (i >= n) break;
      const from = i;
      while (i < n && h[i] >= 0.35) i++;
      const to = i - 1;
      if (to - from < 1) continue;

      const X = k => PAD + k * dx, T = k => this.top + base[k] - h[k], B = k => this.top + base[k] + Math.min(4.5, h[k] * 0.5) * lip[k];
      c.beginPath();
      c.moveTo(X(from) - 1, this.top + base[from] + 0.5);
      for (let k = from; k < to; k++) c.quadraticCurveTo(X(k), T(k), (X(k) + X(k + 1)) / 2, (T(k) + T(k + 1)) / 2);
      c.quadraticCurveTo(X(to), T(to), X(to) + 1, this.top + base[to] + 0.5);
      for (let k = to; k > from; k--) c.quadraticCurveTo(X(k), B(k), (X(k) + X(k - 1)) / 2, (B(k) + B(k - 1)) / 2);
      c.closePath();

      c.save();
      c.shadowColor = 'rgba(0, 0, 0, 0.5)';
      c.shadowBlur = 5;
      c.shadowOffsetY = 2;
      const g = c.createLinearGradient(0, this.top - this.max * 0.8, 0, this.top + 6);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.62, '#f1f1f1');
      g.addColorStop(1, '#bdbdbd');
      c.fillStyle = g;
      c.fill();
      c.restore();
    }
  }
}

/** Words close above an element, as [left, right, gap], so snow never covers them. */
function wordsAbove(el) {
  const r = el.getBoundingClientRect(), out = [], range = document.createRange();
  for (const t of document.querySelectorAll('#app :is(h1, h2, h3, h4, p, li, label, small, span, input, textarea, button, a), #site-footer :is(p, a, h4, label, input, textarea, button)')) {
    if (t === el || t.contains(el) || el.contains(t)) continue;
    let q = t.getBoundingClientRect();
    if (!q.width || q.bottom > r.top + 3 || r.top - q.bottom > 80 || q.right < r.left || q.left > r.right) continue;
    if (!t.matches('input, textarea, button, .btn')) { range.selectNodeContents(t); q = range.getBoundingClientRect(); }
    if (q.width) out.push([q.left - r.left, q.right - r.left, Math.max(0, r.top - q.bottom)]);
  }
  return out;
}

function visible(e) {
  if (!e.rw || (e.el.checkVisibility && !e.el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) return false;
  if (e.fixed) return true;
  const x = e.vx + e.rw / 2, y = e.vy + Math.min(14, e.el.offsetHeight / 2);
  if (y < 0 || y > H || x < 0 || x > W) return e.vy > -40 && e.vy < H + 40;
  const hit = document.elementsFromPoint(x, y).find(t => !root.contains(t));
  return !hit || e.el.contains(hit) || hit.contains(e.el) || !!hit.closest('.nav, .fab');
}

// ── Flakes and powder ───────────────────────────────────────────────────────

function drawSprites() {
  const make = (size, paint) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.translate(size / 2, size / 2);
    paint(g, size / 2);
    return c;
  };
  const dot = make(32, (g, r) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
    f.addColorStop(0, 'rgba(255,255,255,1)');
    f.addColorStop(0.45, 'rgba(255,255,255,0.85)');
    f.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = f;
    g.fillRect(-r, -r, r * 2, r * 2);
  });
  // Drawn close to the size they are shown at, or the arms break up.
  const crystal = side => make(30, g => {
    g.scale(30 / 64, 30 / 64);
    const r = 32;
    g.strokeStyle = '#fff';
    g.lineCap = 'round';
    for (let a = 0; a < 6; a++) {
      g.save();
      g.rotate(a * Math.PI / 3);
      g.lineWidth = 5;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r + 4); g.stroke();
      g.lineWidth = 4;
      for (const [y, l] of side) { g.beginPath(); g.moveTo(-l, y - l * 0.8); g.lineTo(0, y); g.lineTo(l, y - l * 0.8); g.stroke(); }
      g.restore();
    }
  });
  // One flake in a while is the bat from the logo.
  const bat = make(36, g => {
    g.fillStyle = '#fff';
    g.scale(0.105, 0.105);
    g.translate(-162, -116);
    g.fill(new Path2D('M162.13 85.15C148.89 85.15 141.72 66.98 139.1 56.46C137.67 62.97 136.23 69.47 134.8 75.98C132.58 86.04 127.52 84.47 120.82 80.01C80.54 53.26 40.27 26.51 0 -0.24C21.69 61.88 54.23 129.2 101.34 176.45C91.35 158.15 65.61 111.88 66.21 92C66.48 83.19 70.94 81.33 78.63 84.25C119.05 99.6 162.13 187.63 162.13 232C162.13 187.63 205.21 99.6 245.63 84.25C253.32 81.33 257.78 83.19 258.04 92C258.65 111.88 232.91 158.15 222.92 176.45C270.03 129.2 302.57 61.88 324.26 -0.24C283.99 26.51 243.71 53.26 203.44 80.01C196.73 84.47 191.68 86.04 189.46 75.98C188.02 69.47 186.59 62.97 185.16 56.46C182.54 66.98 175.37 85.15 162.13 85.15Z'));
  });
  // Packed snow: a slightly uneven edge, soft dents, and grain.
  const ball = make(200, g => {
    const edge = a => 94 + 5 * bumps(a * 2.4, 3) * Math.sin(a / 2) ** 0.5;
    g.beginPath();
    for (let a = 0; a < 6.29; a += 0.05) g.lineTo(Math.cos(a) * edge(a), Math.sin(a) * edge(a));
    g.closePath();
    g.fillStyle = '#efefef';
    g.fill();
    g.clip();
    for (let i = 0; i < 150; i++) {
      const a = bumps(i, 5) * 6.29, d = Math.sqrt(bumps(i, 9)) * 92, r = 7 + 17 * bumps(i, 21), x = Math.cos(a) * d, y = Math.sin(a) * d;
      const f = g.createRadialGradient(x, y, 0, x, y, r), tone = i % 5 < 2 ? '0,0,0' : '255,255,255', k = i % 5 < 2 ? 0.085 : 0.42;
      f.addColorStop(0, `rgba(${tone},${k})`);
      f.addColorStop(1, `rgba(${tone},0)`);
      g.fillStyle = f;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 420; i++) {
      const a = bumps(i, 31) * 6.29, d = Math.sqrt(bumps(i, 37)) * 95;
      g.fillStyle = i % 3 ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.10)';
      g.fillRect(Math.cos(a) * d, Math.sin(a) * d, 1.6, 1.6);
    }
  }).toDataURL();
  return { ball, dot, crystals: [crystal([[-17, 9]]), crystal([[-12, 10]]), crystal([[-21, 7], [-11, 6]])], bat };
}

function flake(f = {}, anywhere = false) {
  const z = Math.random() ** 1.25 * 0.72 + 0.28;       // 1 is close to you
  f.z = z;
  f.x = rnd(-40, W + 40);
  f.y = anywhere ? rnd(-H * 0.6, H * 0.35) : rnd(-60, -8);
  f.v = 24 + 62 * z;
  f.sway = rnd(5, 17);
  f.pace = rnd(0.5, 1.3);
  f.phase = rnd(0, 6.3);
  f.a = rnd(0, 6.3);
  f.spin = rnd(-0.9, 0.9);
  f.px = f.py = 0;
  f.lands = z > 0.62 && Math.random() < 0.86;
  const kind = Math.random();
  if (z > 0.74 && kind < 0.02) { f.img = sprites.bat; f.r = 9; f.spin *= 0.25; f.a = rnd(-0.4, 0.4); }
  else if (z > 0.66 && kind < 0.5) { f.img = sprites.crystals[Math.floor(Math.random() * 3)]; f.r = 4 + 3.4 * z; }
  else { f.img = sprites.dot; f.r = 1.2 + 3 * z; }
  f.o = 0.32 + 0.63 * z;
  return f;
}

function puff(x, y, vx, vy, n) {
  for (let i = 0; i < n && powder.length < 280; i++) {
    powder.push({ x: x + rnd(-5, 5), y: y + rnd(-4, 4), vx: vx * rnd(0.3, 1.1) + rnd(-45, 45), vy: vy * rnd(0.3, 1.1) + rnd(-70, 25), r: rnd(0.9, 2.9), life: rnd(0.7, 1.7), t: 0 });
  }
}

// ── Snowballs ───────────────────────────────────────────────────────────────

class Ball {
  constructor(x, y, r) {
    this.x = x; this.y = y; this.r = this.want = r;      // it grows towards `want`
    this.vx = 0; this.vy = 0; this.a = 0;
    this.on = null;      // the edge it rests on
    this.under = null;   // the ball it is stacked on
    this.goal = null;    // the page x it is rolling to
    this.hop = this.idle = this.lost = this.stuck = 0;
    this.el = document.createElement('div');
    this.el.className = 'snow__ball';
    this.el.innerHTML = '<i></i><b></b>';
    this.skin = this.el.firstChild;
    this.skin.style.backgroundImage = `url(${sprites.ball})`;
    this.skin.style.backgroundPosition = 'center';
    this.el.addEventListener('pointerdown', e => this.grab(e));
    pageLayer.append(this.el);
    // Too many: the smallest loose one goes, never part of a snowman.
    if (balls.length >= 12) balls.filter(b => !b.held && !b.under && !b.loaded).sort((p, q) => p.r - q.r)[0]?.burst();
    balls.push(this);
  }

  feed(volume, most = this.on ? this.on.fits(this.x) : BALL_MAX) { if (this.want < most) this.want = Math.min(most, Math.sqrt(this.want * this.want + volume / Math.PI)); }

  grab(e) {
    if (e.button || this.held) return;
    e.preventDefault();
    e.stopPropagation();
    // On a ledge it rolls with the hand first, and comes off when it is lifted.
    const rail = this.on;
    if (!rail) this.free();
    if (hand.ball === this) hand.ball = null;
    this.held = { x: e.clientX, y: e.clientY, sy: e.clientY, ox: this.x - e.clientX, oy: this.y - e.clientY - scroll, rail, touch: e.pointerType === 'touch', up: 0 };
    this.el.setPointerCapture(e.pointerId);
    this.el.classList.add('is-held');
    const done = new AbortController(), on = (type, fn) => this.el.addEventListener(type, fn, { signal: done.signal });
    const drop = thrown => { done.abort(); this.el.classList.remove('is-held'); this.drop(thrown); };
    on('pointermove', m => { this.held.x = m.clientX; this.held.y = m.clientY; });
    on('pointerup', () => drop(true));
    on('pointercancel', () => drop(false));
  }

  drop(mayThrow) {
    const rail = this.held.rail, s = Math.hypot(this.vx, this.vy);
    this.held = null;
    this.over = true;       // the hand is still on it: leaving must not push it
    if (rail) return;
    this.thrown = mayThrow && s > 700;
    if (this.thrown) {
      if (s > 1500) { this.vx *= 1500 / s; this.vy *= 1500 / s; }
      return;
    }
    // Set down, not thrown: it goes straight down, onto a ball or a ledge that is close.
    this.vx *= 0.12;
    this.vy = clamp(this.vy * 0.12, 0, 60);
    const base = balls.filter(b => b !== this && holds(b) && Math.abs(this.x - b.x) < (this.r + b.r) * 0.9 && this.y < b.y + b.r * 0.3 && b.y - this.y < this.r + b.r + 70)
      .sort((p, q) => Math.hypot(p.x - this.x, p.y - this.y) - Math.hypot(q.x - this.x, q.y - this.y))[0];
    if (base) return this.stack(base);
    for (const e of near) {
      if (e.fixed || !e.shown || this.x < e.x - 4 || this.x > e.x + e.w + 4) continue;
      const top = e.surface(this.x, 0.75);
      if (this.y + this.r > top - 6 && this.y - this.r * 0.6 < top) { this.on = e; this.hop = this.y + this.r - top; this.vy = 0; break; }
    }
  }

  /** Settle on top of another ball, a little smaller than it. */
  stack(b) {
    this.on = this.goal = null;
    this.under = b;
    this.off = clamp((this.x - b.x) * 0.2, -b.r * 0.12, b.r * 0.12);
    this.from = [this.x - b.x, this.y - b.y];
    this.t = 0;
    this.want = Math.min(this.want, Math.max(b.want * 0.9, 6));
    this.vx = this.vy = 0;
  }

  /** Let go of whatever holds it, and of anything standing on it. */
  free() {
    this.on = this.under = this.goal = null;
    this.hop = 0;
    balls.forEach(b => { if (b.under === this) b.free(); });
  }

  gone() {
    this.free();
    this.dead = true;
    if (hand.ball === this) hand.ball = null;
    this.el.remove();
  }

  burst(edge) {
    puff(this.x, this.y, this.vx * 0.35, -Math.abs(this.vy) * 0.22, Math.round(8 + this.r * 1.3));
    if (edge) edge.add(this.x, Math.PI * this.r * this.r * 0.7, this.r * 1.3);
    this.gone();
  }

  step(dt) {
    // Snow packs on over a moment, however much was picked up.
    const d = this.want - this.r;
    this.r += d > 0 ? Math.min(d, (2 + Math.min(d * 3, 11)) * dt) : Math.max(d, -34 * dt);

    const h = this.held;
    if (h?.rail) {
      const e = h.rail, x = h.x + h.ox;
      if (this.on !== e || Math.abs(h.y - h.sy) > (h.touch ? 26 : 16) || x < e.x - 34 || x > e.x + e.w + 34) { this.free(); h.rail = null; }
      else this.goal = x;
    }
    if (h && !h.rail) {
      // A finger hides what is under it, so the ball rides above.
      h.up += ((h.touch ? this.r + 26 : 0) - h.up) * (1 - Math.exp(-dt * 8));
      const tx = h.x + h.ox, ty = h.y + h.oy + scroll - h.up, k = 1 - Math.exp(-dt * 15), v = 1 - Math.exp(-dt * 30);
      const nx = this.x + (tx - this.x) * k, ny = this.y + (ty - this.y) * k;
      this.vx += ((nx - this.x) / dt - this.vx) * v;
      this.vy += ((ny - this.y) / dt - this.vy) * v;
      this.a += (nx - this.x) / this.r * 0.4;
      this.x = nx; this.y = ny;
      near.forEach(e => { if (!e.fixed && e.shown) this.feed(e.bite(this.x, this.y, this.r) * e.gain()); });
      return;
    }

    if (this.under) {
      const b = this.under;
      if (b.dead) this.free();
      else {
        this.t = Math.min(1, this.t + dt / 0.45);
        const k = smooth(0, 1, this.t), was = this.x;
        this.x = b.x + this.from[0] + (this.off - this.from[0]) * k;
        this.y = b.y + this.from[1] + (-(b.r + this.r) * 0.84 - this.from[1]) * k;
        this.a += (this.x - was) / this.r;
        this.vx = this.vy = 0;
        return;
      }
    }

    if (this.on) {
      const e = this.on;
      if (edges.get(e.el) !== e) this.on = null;                          // the page took the ledge away
      else if (!near.has(e) || !e.w || Math.abs(e.rw - e.w) > 1) return;  // out of view or being resized: it waits
      else if (e.shown) this.lost = 0;
      else if ((this.lost += dt) > 1.2) this.on = null;                   // something covers the ledge
      if (this.on) return this.roll(e, dt);
      this.free();
    }

    const was = this.y + this.r;
    this.vy = Math.min(this.thrown ? 1500 : 620, this.vy + GRAVITY * dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.a += this.vx * dt / this.r * 0.5;
    const now = this.y + this.r;
    if (this.vy > 0) {
      for (const e of near) {
        if (e.fixed || !e.shown || this.x < e.x + 5 || this.x > e.x + e.w - 5) continue;
        const top = e.surface(this.x, 0.75);
        if (was > top + 8 || now < top) continue;
        if (this.thrown && Math.hypot(this.vx, this.vy) > 1000) return this.burst(e);
        this.y = top - this.r;
        if (this.vy > 260) { puff(this.x, top, 0, -40, 3); this.vy *= -0.16; this.vx *= 0.6; }
        else { this.vy = 0; this.vx = clamp(this.vx * 0.6, -ROLL, ROLL); this.on = e; this.thrown = false; }
        break;
      }
    }
    if (this.x < -80 || this.x > W + 80 || this.y > scroll + H + 260 || this.y < scroll - 900) this.gone();
  }

  /** Along a ledge: calmly to where it was pushed, and never over the end. */
  roll(e, dt) {
    const m = Math.min(e.w / 2, Math.max(this.r * 0.7 + 4, e.round * 0.6)), lo = e.x + m, hi = e.x + e.w - m, was = this.x;
    this.x += e.dx;
    if (this.goal !== null) {
      const far = clamp(this.goal += e.dx, lo, hi) - this.x;
      const cap = this.loaded ? 100 : this.held ? DRAG : ROLL * (0.55 + 0.45 * this.r / BALL_MAX);
      this.vx += (clamp(far * 5, -cap, cap) - this.vx) * (1 - Math.exp(-dt * 8));
      this.stuck = Math.abs(this.vx) < 8 || Math.abs(this.moved) < 8 ? this.stuck + dt : 0;
      if (this.stuck > 0.4 && !this.held && hand.ball !== this) { this.goal = null; this.stuck = 0; }
    } else {
      this.vx *= Math.exp(-dt * (Math.abs(this.vx) < 30 ? 8 : 3.5));
      if (Math.abs(this.vx) < 2) this.vx = 0;
    }
    this.x += this.vx * dt;
    if (this.x < lo) { this.x += (lo - this.x) * Math.min(1, dt * 10); this.vx = Math.max(0, this.vx); }
    if (this.x > hi) { this.x += (hi - this.x) * Math.min(1, dt * 10); this.vx = Math.min(0, this.vx); }
    this.moved = (this.x - was - e.dx) / dt;
    this.a += clamp(this.moved / this.r, -9, 9) * dt;

    // Crumbs left lying about melt away.
    this.idle = this.moved && Math.abs(this.moved) > 2 ? 0 : this.idle + dt;
    if (this.idle > 6 && this.want < 7 && !this.loaded && !this.held && (this.want -= dt * 1.2) < 3) return this.gone();

    // Rolling picks up the snow it rolls over.
    const most = e.fits(this.x);
    if (Math.abs(this.moved) > 14 && this.want < most) this.feed(e.bite(this.x, e.y - this.r * 0.4, this.r * 0.9) * e.gain());
    // Too tall for the words above: it sheds until it clears them.
    if (this.want > most) this.want = most;
    if (this.r > most + 0.5 && Math.random() < 0.4) puff(this.x, this.y - this.r, this.vx * 0.3, -30, 1);

    this.hop *= Math.exp(-dt * 12);
    this.y = e.surface(this.x, 0.75) - this.r + this.hop;
    this.vy = 0;
  }

  draw() {
    const d = this.r * 2;
    this.el.style.transform = `translate(${this.x - this.r}px, ${this.y - this.r}px) scale(${d / 100})`;
    this.skin.style.transform = `rotate(${this.a}rad)`;
    // Room for a fingertip round a small ball (used on touch screens only).
    const room = Math.round(Math.max(0, 24 - this.r) * 100 / d);
    if (room !== this.room) this.el.style.setProperty('--room', `${-(this.room = room)}px`);
  }
}

const carried = b => balls.find(c => c.under === b);

/** Whether another ball can go on top of this one: three high at most. */
function holds(b) {
  let floors = 1;
  for (let u = b; u.under; u = u.under) floors++;
  return !b.dead && !b.held && (b.on || b.under) && floors < 3 && !carried(b);
}

function collide() {
  for (let i = 0; i < balls.length; i++) {
    for (let k = i + 1; k < balls.length; k++) {
      const [a, b] = balls[i].y < balls[k].y ? [balls[i], balls[k]] : [balls[k], balls[i]];     // a is the higher one
      if (a.dead || b.dead || (a.held && !a.held.rail) || (b.held && !b.held.rail) || a.under || b.under === a) continue;
      const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1, gap = a.r + b.r - d;
      if (gap <= 0) continue;
      // Lowered gently onto a resting ball: it stays.
      if (!a.on && Math.abs(dx) < (a.r + b.r) * 0.55 && a.vy < 700 && Math.abs(a.vx) < 400 && holds(b)) {
        a.stack(b);
        puff(a.x, b.y - b.r, 0, -30, 4);
        continue;
      }
      const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      // A hard throw knocks a snowman down. Anything softer leaves it standing.
      if (a.thrown && rel < -480) { if (b.under) b.free(); carried(b)?.free(); b.loaded = false; }
      const firmA = a.loaded, firmB = b.loaded || b.under, sa = firmA ? 0 : firmB ? 1 : 0.5, sb = firmB ? 0 : firmA ? 1 : 0.5;
      a.x += nx * gap * sa;
      if (!a.on) a.y += ny * gap * sa;
      b.x -= nx * gap * sb;
      if (!a.on && Math.abs(nx) < 0.25) a.vx += dx < 0 ? -40 : 40;      // no balancing on a full snowman
      if (rel < 0) { const j = rel * 0.6; if (!firmA) { a.vx -= j * nx; if (!a.on) a.vy -= j * ny; } if (!firmB) b.vx += j * nx; }
    }
  }
  // The top ball of a stack gets a face, the one it stands on gets the bat.
  for (const b of balls) {
    const top = carried(b);
    b.loaded = !!top;
    b.el.classList.toggle('is-head', !!b.under && !top);
    b.el.classList.toggle('is-body', !!top && !carried(top));
  }
}

// ── The cursor ──────────────────────────────────────────────────────────────

/** The snowy ledge a finger came down on. Close is enough: a fingertip is wide. */
function railAt(x, y) {
  let best = null, least = 30;
  for (const e of near) {
    // A swipe over a carousel turns the slide, so it does not roll snow as well.
    if (e.fixed || !e.shown || x < e.x - 12 || x > e.x + e.w + 12 || e.el.closest('.testimonials-wrap, .work-carousel')) continue;
    const d = y > e.y ? y - e.y : Math.max(0, e.y - e.max - y);
    if (d < least) { least = d; best = e; }
  }
  return best;
}

function sweep(dt) {
  if (!hand.on) return;
  hand.x = hand.cx;
  hand.y = hand.cy + scroll;
  if (hand.touch) {
    if (hand.px < -9e3) hand.rail = railAt(hand.x, hand.y);
    // Along a ledge the finger may wander up and down a little.
    if (hand.rail) { if (Math.abs(hand.y - hand.rail.y) < 70) hand.y = hand.rail.y - 5; else { hand.rail = null; hand.px = -1e4; } }
  }
  if (hand.px < -9e3) { hand.px = hand.x; hand.py = hand.y; }
  const dx = hand.x - hand.px, dy = hand.y - hand.py, far = Math.hypot(dx, dy), ease = 1 - Math.exp(-dt * 40);
  hand.vx += (clamp(dx / dt, -2600, 2600) - hand.vx) * ease;
  hand.vy += (clamp(dy / dt, -2600, 2600) - hand.vy) * ease;
  hand.kept = Math.max(0, hand.kept - dt * 60);
  const speed = Math.hypot(hand.vx, hand.vy), dir = Math.sign(hand.vx);

  // The ball being pushed follows the hand at its own pace.
  let b = hand.ball;
  if (b) {
    hand.idle = speed < 45 ? hand.idle + dt : 0;
    if (!b.on || b.held || b.loaded || Math.abs(hand.y - b.y) > b.r + 48) b = hand.ball = null;
    else if (hand.idle > 0.25 || hand.vx * hand.dir < -40) { b.goal = b.x + b.vx * 0.12; b = hand.ball = null; }
    else if (speed >= 45) b.goal = clamp(hand.x + hand.dir * (b.r + 6), b.x - 220, b.x + 220);
  }
  if (balls.some(o => o.held)) return;

  if (far >= 0.5) {
    const n = Math.min(60, Math.ceil(far / 7));
    for (const e of near) {
      if (!e.shown) continue;
      const y0 = e.fixed ? e.y + scroll : e.y;
      if (Math.min(hand.y, hand.py) - REACH > y0 + 12 || Math.max(hand.y, hand.py) + REACH < y0 - e.max - 4) continue;
      if (Math.max(hand.x, hand.px) + REACH < e.x || Math.min(hand.x, hand.px) - REACH > e.x + e.w) continue;
      let off = 0;
      for (let i = 1; i <= n; i++) {
        const x = hand.px + dx * i / n, y = hand.py + dy * i / n - (e.fixed ? scroll : 0);
        if (b?.on === e && (b.x - x) * hand.dir < b.r) break;      // the snow ahead is for the ball
        const got = e.bite(x, y, REACH);
        off += got;
        if (got > 6) puff(x + Math.sign(dx) * 6, (e.fixed ? y + scroll : y) - 2, clamp(hand.vx * 0.2, -180, 180), clamp(hand.vy * 0.2, -160, 60) - 40, Math.min(3, Math.round(got / 26) + (Math.random() < 0.4 ? 1 : 0)));
      }
      if (!off || e.fixed || b || (hand.touch && hand.rail !== e)) continue;

      // Pushing along the edge packs the snow into a ball.
      if (Math.abs(hand.vx) > Math.abs(hand.vy) * 0.8 && (hand.kept += off) > 150) {
        const r = clamp(Math.sqrt(hand.kept * 0.7 / Math.PI), 5, Math.min(9, e.fits(hand.x)));
        b = new Ball(clamp(hand.x + dir * r, e.x + 8, e.x + e.w - 8), 0, r);
        b.on = e;
        b.y = e.surface(b.x, 0.75) - r;
        b.vx = dir * 60;
        push(b, dir);
        hand.kept = 0;
      }
    }

    // Meeting a ball pushes it. A slow hand passes over, so it can be picked up, and a snowman stands.
    for (const o of balls) {
      if (o.under || o.loaded || o === hand.ball || o.over || Math.abs(hand.vx) < (hand.touch ? 30 : 140) || Math.abs(hand.vx) < Math.abs(hand.vy) * 0.8) continue;
      const t = clamp(((o.x - hand.px) * dx + (o.y - hand.py) * dy) / (far * far), 0, 1);
      if (Math.hypot(o.x - (hand.px + dx * t), o.y - (hand.py + dy * t)) > o.r + 9) continue;
      if (o.on) { if (!hand.ball) push(o, dir); }
      else { o.vx = clamp(hand.vx, -500, 500); o.vy = clamp(hand.vy, -500, 300); }
    }
  }
  // Leaving a ball the hand already rests on does not push it.
  for (const o of balls) o.over = Math.hypot(o.x - hand.x, o.y - hand.y) < o.r + 9;
}

function push(b, dir) {
  hand.ball = b;
  hand.dir = dir;
  hand.idle = 0;
  b.goal = clamp(hand.x + dir * (b.r + 6), b.x - 220, b.x + 220);
}

// ── The loop ────────────────────────────────────────────────────────────────

function tick(t) {
  raf = requestAnimationFrame(tick);
  const real = (t - last) / 1000;
  last = t;
  if (real <= 0) return;
  const dt = Math.min(0.034, real);
  frame++;

  // Struggling device: fewer flakes and a softer canvas.
  slow = slow * 0.97 + (real > 0.024 ? 0.03 : 0);
  if (slow > 0.6 && quality > 0.4 && frame > 120) { quality -= 0.3; slow = 0; size(); }

  const y = window.scrollY, moved = y - scroll;
  scroll = y;

  near.forEach(e => e.measure());
  near.forEach(e => e.place(dt));

  sweep(dt);
  for (const b of balls) b.step(dt);
  if (balls.length) { balls = balls.filter(b => !b.dead); collide(); balls.forEach(b => b.draw()); }

  // Fine snow the eye does not see: drifts grow quickly at first, then slowly.
  const age = (t - started) / 1000;
  if ((fell += dt) > 0.2) {
    const inch = fell * (0.09 + 0.3 * Math.exp(-age / 30));
    fell = 0;
    near.forEach(e => { if (e.shown && !e.loose) e.grow(inch * (e.max / 14 + 0.35)); });
  }

  ctx.clearRect(0, 0, W, H);
  const wind = Math.sin(t / 7300) * 14 + Math.sin(t / 2900) * 5, s = hand.on ? Math.hypot(hand.vx, hand.vy) : 0;
  for (const f of flakes) {
    f.y += f.v * dt + f.py * dt - moved * (0.3 + 0.7 * f.z);
    f.x += (wind * f.z + Math.sin(t / 1000 * f.pace + f.phase) * f.sway + f.px) * dt;
    f.a += f.spin * dt;
    if (f.px || f.py) { const k = Math.exp(-dt * 2.6); f.px *= k; f.py *= k; }
    if (s > 90) {
      const ox = f.x - hand.cx, oy = f.y - hand.cy, d = ox * ox + oy * oy;
      if (d < 7200) { const k = (1 - d / 7200) * dt * 5; f.px += hand.vx * k * 0.5; f.py += hand.vy * k * 0.4; }
    }
    if (f.lands && f.y > 0) {
      const py = f.y + scroll;
      for (const e of near) {
        if (!e.shown || f.x < e.x || f.x > e.x + e.w) continue;
        const top = e.surface(f.x), at = e.fixed ? f.y : py;
        if (at >= top && at < top + 7 + Math.abs(moved)) { e.add(f.x, 10 + f.r * 5, 5); flake(f); break; }
      }
    }
    if (f.y > H + 12) { flake(f); }
    else if (f.y < -H * 0.7) f.y = H + 8;
    if (f.x < -50) f.x = W + 40; else if (f.x > W + 50) f.x = -40;
    if (f.y < -12) continue;
    ctx.globalAlpha = f.o;
    if (f.img === sprites.dot) ctx.drawImage(f.img, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    else {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.a);
      ctx.drawImage(f.img, -f.r, -f.r, f.r * 2, f.r * 2);
      ctx.restore();
    }
  }

  // Powder: page coordinates, falls on whatever is below.
  let keep = 0;
  ctx.fillStyle = '#fff';
  for (const p of powder) {
    p.t += dt;
    if (p.t > p.life) continue;
    const was = p.y;
    p.vy += 620 * dt;
    p.vx *= Math.exp(-dt * 1.8);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.vy > 60 && p.t > 0.12) {
      let settled = false;
      for (const e of near) {
        if (e.fixed || !e.shown || p.x < e.x || p.x > e.x + e.w) continue;
        const top = e.surface(p.x);
        if (was <= top && p.y >= top) { e.add(p.x, p.r * p.r * 2.6, 5); settled = true; break; }
      }
      if (settled) continue;
    }
    ctx.globalAlpha = Math.min(1, (p.life - p.t) * 2.6);
    ctx.beginPath();
    ctx.arc(p.x, p.y - scroll, p.r, 0, 6.3);
    ctx.fill();
    powder[keep++] = p;
  }
  powder.length = keep;
  ctx.globalAlpha = 1;

  for (const e of near) {
    if (e.loose) e.slump();
    if (e.dirty && e.shown && e.h && (e.loose || frame % 4 === (e.seed | 0) % 4 || balls.length || hand.kept)) e.draw();
  }
  hand.px = hand.x;
  hand.py = hand.y;
}

// ── Finding things to settle on ─────────────────────────────────────────────

function scan() {
  if (!running) return;
  const found = new Set(document.querySelectorAll(ALL));
  for (const [el, e] of edges) if (!found.has(el)) { e.canvas.remove(); watcher.unobserve(el); edges.delete(el); near.delete(e); }
  for (const el of found) {
    if (edges.has(el)) continue;
    const e = new Edge(el, EDGES.find(k => el.matches(k[0]))[1]);
    edges.set(el, e);
    watcher.observe(el);
  }
}
const rescan = (wait = 250) => { clearTimeout(scanTimer); scanTimer = setTimeout(scan, wait); };

function size() {
  W = document.documentElement.clientWidth;
  H = window.innerHeight;
  dpr = Math.min(quality < 1 ? 1 : 2, window.devicePixelRatio || 1);
  sky.width = W * dpr;
  sky.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  const want = Math.round(clamp(W * H / 9500, 40, 150) * quality);
  while (flakes.length < want) flakes.push(flake({}, true));
  flakes.length = want;
}

/** The case study player and the template previews are their own worlds: no snow there. */
const quiet = () => document.body.classList.contains('in-story') || /^\/templates\/[^/]+/.test(location.pathname);

function start() {
  if (running) return;
  running = true;
  sprites ??= drawSprites();
  root = document.createElement('div');
  root.className = 'snow';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<canvas class="snow__sky"></canvas><div class="snow__page"></div><div class="snow__fixed"></div>';
  [sky, pageLayer, fixedLayer] = root.children;
  ctx = sky.getContext('2d');
  document.body.append(root);
  document.body.classList.add('has-snow');
  scroll = window.scrollY;
  flakes = []; powder = []; balls = []; edges = new Map(); near = new Set();
  size();

  off = new AbortController();
  const on = (el, type, fn, o = {}) => el.addEventListener(type, fn, { passive: true, signal: off.signal, ...o });

  watcher = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
    const e = edges.get(target);
    if (!e) return;
    if (isIntersecting) {
      near.add(e);
      e.measure();
      if (!e.h && e.rw > 20) {
        e.shape(e.rw, parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0);
        // It has been snowing while you were further up the page.
        const been = (performance.now() - started) / 1000;
        if (been > 6) e.grow(Math.min(e.max * 0.7, been * 0.16));
      }
    } else { near.delete(e); e.show(false); }
  }), { rootMargin: '80px' });
  changes = new MutationObserver(() => rescan());
  changes.observe(document.getElementById('app'), { childList: true, subtree: true });

  const track = (x, y) => { if (!hand.on) hand.px = -1e4; hand.cx = x; hand.cy = y; hand.on = true; };
  const lift = () => { hand.on = false; hand.vx = hand.vy = hand.kept = 0; hand.px = -1e4; hand.rail = hand.ball = null; balls.forEach(b => { b.over = false; }); };
  let scrolling = false;
  on(window, 'pointermove', e => { if (e.pointerType !== 'touch') { hand.touch = false; track(e.clientX, e.clientY); } });
  // The browser took the finger to scroll the page: it is not touching the snow.
  on(window, 'pointercancel', e => { if (e.pointerType === 'touch') { scrolling = true; lift(); } });
  on(document.documentElement, 'pointerleave', lift);
  on(window, 'touchstart', e => { lift(); scrolling = false; hand.touch = true; track(e.touches[0].clientX, e.touches[0].clientY); });
  on(window, 'touchmove', e => { if (!scrolling) track(e.touches[0].clientX, e.touches[0].clientY); });
  on(window, 'touchend', lift);
  on(window, 'touchcancel', lift);
  on(document, 'click', e => { for (const [el, d] of edges) if (d.h && d.shown && el.contains(e.target) && el.matches('.btn, .ch-link, .fab__trigger, .testimonials-btn, .work-carousel__arrow, .way__copy, .footer__social-link')) d.shake(); }, { capture: true });
  // A phone's address bar changes the height on every scroll. Only a new width moves the ledges.
  on(window, 'resize', () => { const w = W; size(); if (W !== w) edges.forEach(e => { e.w = 0; }); });
  on(document, 'visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
  });

  started = last = performance.now();
  scan();
  raf = requestAnimationFrame(t => { root.classList.add('is-on'); tick(t); });
}

function stop() {
  if (!running) return;
  running = false;
  cancelAnimationFrame(raf);
  clearTimeout(scanTimer);
  off.abort();
  watcher.disconnect();
  changes.disconnect();
  document.body.classList.remove('has-snow');
  const old = root;
  old.classList.remove('is-on');
  setTimeout(() => old.remove(), 450);
}

// ── On and off ──────────────────────────────────────────────────────────────

const read = () => { try { return localStorage.getItem(STORE); } catch { return null; } };
const save = v => { try { localStorage.setItem(STORE, v); } catch { /* private window */ } };

function wanted() {
  const said = read();
  if (said) return said === 'on';
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
}

function label() {
  const on = wanted();
  button.setAttribute('aria-pressed', on);
  button.setAttribute('aria-label', on ? 'Turn the snow off' : 'Turn the snow on');
  button.title = on ? 'Turn the snow off' : 'Turn the snow on';
}

export function initSnow() {
  const slot = document.querySelector('.nav__right');
  if (!slot || button) return;
  button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav__snow';
  button.innerHTML = '<i class="ph ph-snowflake" aria-hidden="true"></i>';
  button.addEventListener('click', () => {
    save(wanted() ? 'off' : 'on');
    label();
    wanted() && !quiet() ? start() : stop();
  });
  slot.prepend(button);
  label();

  window.addEventListener('routechange', () => {
    balls.forEach(b => b.gone());
    // A story marks the body a moment after the route changes.
    setTimeout(() => { if (quiet() || !wanted()) stop(); else running ? rescan(350) : start(); }, 420);
  });
  if (wanted() && !quiet()) start();
}
