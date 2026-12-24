/**
 * cscfyb.js: CSC FYB, told as posters.
 * Three inks (blue, pink, yellow) printed slightly out of line, the way a cheap
 * press does it. Students and names here are invented.
 */

export const css = 'cscfyb';
export const cta = { href: 'https://fyb.lymoralabs.com', label: 'See the portal' };

const IMG = '/assets/images/projects/work';
const BLUE = '#1d38d8', PINK = '#ff4f8b', YELLOW = '#ffdf1b', PAPER = '#f4f6fa';

// ── Drawings ────────────────────────────────────────────────────────────────

/** Heads for the class wall: same shoulders, different hair. */
const HAIR = [
  '<path d="M27 46q-4-28 23-28t23 28q-4-14-23-14t-23 14z"/>',                                              // low cut
  '<path d="M50 4a29 29 0 00-26 42q3-14 26-14t26 14A29 29 0 0050 4z"/>',                                                                       // afro
  '<path d="M26 46q-2-32 24-32t24 32q-6-14-24-14t-24 14z"/><circle cx="50" cy="8" r="10"/>',   // bun
  '<path d="M18 92q-6-82 32-82t32 82q-10 6-14-4V44H32v44q-4 10-14 4z"/>',                                  // long
  '<path d="M26 40V10h48v30q-6-10-24-10t-24 10z"/>',                                                          // flat top
  '<path d="M16 100q-4-90 34-90t34 90q-14-2-15-30 6-32-19-34-25 2-19 34-1 28-15 30z"/>',                   // scarf
  '<path d="M25 36q0-24 25-24t25 24l14 5H25z"/>',                                                  // cap
];
const head = (i, skin, hair, fit = 'slice') => `
  <svg viewBox="-8 -14 116 124" preserveAspectRatio="xMidYMax ${fit}">
    <path d="M4 110q2-26 34-30h24q32 4 34 30z" fill="${hair}"/>
    ${i % 7 === 3 || i % 7 === 5 ? `<g fill="${hair}">${HAIR[i % 7]}</g>` : ''}
    <path d="M40 66h20v18q-10 8-20 0z" fill="${skin}"/><ellipse cx="50" cy="50" rx="21" ry="26" fill="${skin}"/>
    ${i % 7 === 3 || i % 7 === 5 ? `<path d="M29 46q2-22 21-22t21 22q-8-12-21-12t-21 12z" fill="${hair}"/>` : `<g fill="${hair}">${HAIR[i % 7]}</g>`}
    ${i % 3 === 0 ? `<g fill="none" stroke="${hair}" stroke-width="2.6"><circle cx="41" cy="52" r="7"/><circle cx="59" cy="52" r="7"/></g>` : `<g fill="${hair}"><circle cx="42" cy="51" r="2.6"/><circle cx="58" cy="51" r="2.6"/></g>`}
    <path d="M42 65q8 6 16 0" fill="none" stroke="${hair}" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`;

const PAIRS = [[YELLOW, PINK, BLUE], [PINK, YELLOW, BLUE], [BLUE, PINK, YELLOW], [PAPER, PINK, BLUE], [BLUE, YELLOW, PINK], [YELLOW, PAPER, BLUE], [PINK, PAPER, BLUE]];
const card = i => {
  const [bg, skin, hair] = PAIRS[(i * 3 + (i / 8 | 0)) % PAIRS.length];
  return `<li style="--i:${(i * 17) % 40};background:${bg}">${head(i * 5 + (i / 7 | 0), skin, hair)}</li>`;
};

/** Print a drawing as dots: the darker the drawing, the bigger the dot. */
function halftone(canvas, draw, { cell, color, angle = 0.35, from = 0 }) {
  const { width: w, height: h } = canvas;
  const src = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const s = src.getContext('2d', { willReadFrequently: true });
  s.fillStyle = '#fff'; s.fillRect(0, 0, w, h);
  draw(s, w, h);
  const px = s.getImageData(0, 0, w, h).data;
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, w, h);
  c.fillStyle = color;
  const cos = Math.cos(angle), sin = Math.sin(angle), R = Math.hypot(w, h);
  for (let a = -R; a < R; a += cell) for (let b = -R; b < R; b += cell) {
    const x = a * cos - b * sin + w / 2, y = a * sin + b * cos + h / 2;
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const dark = 1 - px[((y | 0) * w + (x | 0)) * 4] / 255;
    if (dark <= from) continue;
    c.beginPath(); c.arc(x, y, cell * 0.72 * Math.sqrt(dark), 0, 7); c.fill();
  }
}

/** A classmate, lit from the left. Drawn in greys, printed by halftone(). */
function portrait(c, w, h) {
  const u = w / 100;
  c.scale(u, u);
  const shade = (x0, x1, a, b) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const fill = (path, style) => { c.fillStyle = style; c.fill(new Path2D(path)); };
  fill('M-4 126q2-34 36-40l18-4 18 4q34 6 36 40z', shade(0, 100, '#999', '#111'));            // shirt
  fill('M38 70h24v16q-12 14-24 0z', shade(38, 62, '#777', '#222'));                            // neck
  fill('M50 8q-30 0-31 32 0 8 4 14l54 0q4-6 4-14-1-32-31-32z', '#050505');                     // hair
  fill('M27 44q0-22 23-22t23 22q0 36-23 38-23-2-23-38z', shade(24, 78, '#e8e8e8', '#4a4a4a')); // face
  fill('M23 48q4-3 5 3l1 9q-6 0-6-12zM77 48q-4-3-5 3l-1 9q6 0 6-12z', '#777');                 // ears
  fill('M24 42q4-20 26-20t26 20q-8-11-26-11t-26 11z', '#050505');
  c.strokeStyle = '#0a0a0a'; c.lineWidth = 2.4;
  [[39.5, 49], [60.5, 49]].forEach(([x, y]) => { c.beginPath(); c.roundRect(x - 8.5, y - 6, 17, 12, 4); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.stroke(); });
  c.beginPath(); c.moveTo(48, 48); c.lineTo(52, 48); c.stroke();
  fill('M38 48a2.4 2.4 0 104.8 0 2.4 2.4 0 10-4.8 0zM58.5 48a2.4 2.4 0 104.8 0 2.4 2.4 0 10-4.8 0z', '#000');
  c.lineWidth = 2; c.beginPath(); c.moveTo(50, 52); c.quadraticCurveTo(54, 61, 49, 61); c.stroke();
  fill('M40 66q10 4 20 0-2 9-10 9t-10-9z', '#0a0a0a'); fill('M42.5 67.4q7.500 2 15 0l-.8 2.600q-6.700 1.500-13.400 0z', '#fff');
}

const ballot = `
  <svg viewBox="0 0 640 620" aria-hidden="true">
    <g class="slip"><path d="M214 0h212v270H214z" fill="${YELLOW}"/><path d="M244 44h40v40h-40zM244 108h40v40h-40zM244 172h40v40h-40z" fill="none" stroke="${BLUE}" stroke-width="7"/><path d="M302 64h96M302 128h74M302 192h88" stroke="${BLUE}" stroke-width="11"/><path d="M250 126l14 15 30-42" fill="none" stroke="${PINK}" stroke-width="13"/></g>
    <path d="M40 220h560v400H40z" fill="${BLUE}"/>
    <path d="M10 196h620v60H10z" fill="${BLUE}"/><path d="M10 250h620v10H10z" fill="#0d1f8f"/>
    <path d="M190 214h260v20H190z" fill="#070f4a"/>
    <g fill="${PINK}" transform="translate(320 440)"><path d="M-70-14h140V96H-70z"/><path d="M-44-14v-34a44 44 0 0188 0v34h-24v-34a20 20 0 00-40 0v34z"/><circle cy="32" r="15" fill="${BLUE}"/><path d="M-6 34h12v34H-6z" fill="${BLUE}"/></g>
  </svg>`;

const clip = (n, label) => `
  <figure class="handset"><video data-phone muted loop playsinline preload="none" poster="${IMG}/cscfyb-clip-${n}.webp" aria-label="${label}"><source src="/assets/video/cscfyb-${n}.mp4" type="video/mp4"></video></figure>`;

/** Broken two ways so every letter shows: four lines on a desktop, eight on a phone. */
const WIDE = ['Oluwadamilareoluwa', 'Chukwuemeka', 'Abdulrahman', 'Adeyemi-Balogun'];
const TALL = ['Oluwada', 'milareoluwa', 'Chukwu', 'emeka', 'Abdul', 'rahman', 'Adeyemi-', 'Balogun'];
const lines = (words, cls) => `<div class="art longname ${cls}" aria-hidden="true">${words.map((w, i) => `<span style="--i:${i}">${w}</span>`).join('')}</div>`;

// ── The story ───────────────────────────────────────────────────────────────

export const slides = [
  {
    id: 'cover', ink: BLUE,
    html: `
      <canvas class="art face face--pink" width="900" height="1130" aria-hidden="true"></canvas>
      <canvas class="art face face--blue" width="900" height="1130" aria-hidden="true"></canvas>
      <div class="copy">
        <h1>CSC FYB</h1>
        <p>My final year class wanted a flyer for every student. I was the designer.</p>
      </div>`,
    init(el) {
      halftone(el.querySelector('.face--pink'), portrait, { cell: 15, color: PINK, angle: 0.2, from: 0.05 });
      halftone(el.querySelector('.face--blue'), portrait, { cell: 15, color: BLUE, angle: 0.82, from: 0.3 });
    },
  },
  {
    id: 'first', ink: '#fff',
    html: `
      <div class="art dull" aria-hidden="true"><b>Personality of the Day</b><span>${head(1, '#d9dbe3', '#8b90a5')}</span><em>Name here</em></div>
      <img class="art real real--desk" src="${IMG}/cscfyb-flyer-desk.webp" alt="The flyer as a case file on a wooden desk, with a binder clip, magnifying lens, medal and pen" loading="lazy">
      <div class="copy">
        <h2>My first version looked like everybody's.</h2>
        <p>So I binned it and made a case file. A clip, a lens over the title, a medal, a pen resting on the corner. Every piece is placed by code, so any student can drop into it.</p>
      </div>`,
  },
  {
    id: 'name', ink: '#fff',
    html: `
      ${lines(WIDE, 'longname--wide')}${lines(TALL, 'longname--tall')}
      <div class="copy">
        <h2>Then I invented the worst student possible.</h2>
        <p>Four names, 54 letters. He isn't real. He lives in my test data to break layouts, and every change I make has to fit him before it fits anyone else.</p>
      </div>`,
    init(el, { signal }) {
      // Each line is set as big as its own width allows.
      const fit = () => el.querySelectorAll('.longname').forEach(box => [...box.children].forEach(line => {
        line.style.fontSize = '100px';
        line.style.fontSize = `${(100 * box.clientWidth) / line.scrollWidth}px`;
      }));
      window.addEventListener('resize', fit, { signal });
      document.fonts.load('40px "Bowlby One"').then(fit, fit);
      fit();
    },
  },
  {
    id: 'fit', ink: '#fff', wait: true,
    html: `
      <div class="copy">
        <h2>Go on. Give it your full name.</h2>
        <p>The middle one too.</p>
        <label class="namer" data-interactive><span>Name on the flyer</span><input type="text" maxlength="70" value="Ada" autocomplete="off" spellcheck="false"></label>
      </div>
      <div class="art poster">
        <span class="poster__top">Personality of the Day</span>
        <span class="poster__face">${head(1, PINK, BLUE, 'meet')}</span>
        <strong class="poster__name">Ada</strong>
      </div>`,
    init(el, { signal }) {
      const input = el.querySelector('input'), name = el.querySelector('.poster__name');
      function fit() {
        name.textContent = input.value.trim() || 'Your name';
        const H = name.parentElement.clientHeight * 0.36;
        let lo = 8, hi = 260;                          // largest size that fits both ways
        while (hi - lo > 0.5) {
          const mid = (lo + hi) / 2;
          name.style.fontSize = `${mid}px`;
          (name.scrollWidth <= name.clientWidth && name.offsetHeight <= H) ? (lo = mid) : (hi = mid);
        }
        name.style.fontSize = `${lo}px`;
      }
      input.addEventListener('input', fit);
      window.addEventListener('resize', fit, { signal });
      document.fonts.load('40px "Bowlby One"').then(fit, fit);
      fit();
    },
  },
  {
    id: 'desk', ink: BLUE,
    html: `
      <figure class="art print"><video data-desktop muted loop playsinline preload="none" poster="${IMG}/cscfyb-app.webp" aria-label="The long name is typed into the real tool, the flyer beside it updates, and the finished PNG is made"><source src="/assets/video/cscfyb-desktop.mp4" type="video/mp4"></video></figure>
      <div class="copy">
        <h2>Here he is in the real one.</h2>
        <p>My side of the tool, with a class I made up. His name goes in, the flyer changes next to it, and one button turns it into the PNG.</p>
      </div>`,
  },
  {
    id: 'night', ink: BLUE,
    html: `
      <ul class="art faces" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => card(i)).join('')}</ul>
      <div class="copy">
        <h2>17 November, 10:03 at night. The real class walked in.</h2>
        <p>46 answers from 40 students. Somebody's parting words ran to 405 characters. Somebody's favourite lecturer needed 67. I learned a lot about my classmates that night, mostly about their relationship with limits.</p>
      </div>`,
  },
  {
    id: 'zero', ink: BLUE,
    html: `
      <canvas class="art dots" width="1100" height="1100" aria-hidden="true"></canvas>
      <div class="copy">
        <h2>1,319 dots, and none of them failed.</h2>
        <p>People were already using it, and I still had updates to ship. So a script kept loading the page while I released four times in a row. Each dot is one load. That's the number that broke.</p>
      </div>`,
    init(el, { still }) {
      const cv = el.querySelector('canvas'), c = cv.getContext('2d'), N = 1319, cols = 37;
      const step = cv.width / cols;
      let dark = null, raf = 0;
      const mask = () => {
        const m = Object.assign(document.createElement('canvas'), { width: 1100, height: 1100 }).getContext('2d', { willReadFrequently: true });
        m.font = '1180px "Bowlby One"'; m.textAlign = 'center'; m.textBaseline = 'alphabetic';
        const b = m.measureText('0');
        m.fillText('0', 550, 550 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2);
        const d = m.getImageData(0, 0, 1100, 1100).data;
        return Array.from({ length: N }, (_, i) => d[((((i / cols | 0) + 0.5) * step | 0) * 1100 + (((i % cols) + 0.5) * step | 0)) * 4 + 3] > 120);
      };
      const paint = k => {
        c.clearRect(0, 0, 1100, 1100);
        for (let i = 0; i < Math.min(N, k); i++) {
          c.fillStyle = dark[i] ? PINK : BLUE;
          c.beginPath(); c.arc((i % cols + 0.5) * step, ((i / cols | 0) + 0.5) * step, dark[i] ? step * 0.5 : step * 0.15, 0, 7); c.fill();
        }
      };
      el.addEventListener('slide:show', async () => {
        await document.fonts.load('40px "Bowlby One"').catch(() => {});
        dark ??= mask();
        cancelAnimationFrame(raf);
        if (still) return paint(N);
        const t0 = performance.now();
        (function go(t) { const k = Math.min(1, (t - t0) / 1900); paint(k * N); if (k < 1) raf = requestAnimationFrame(go); })(t0);
      });
    },
  },
  {
    id: 'vote', ink: '#0b1675',
    html: `
      <div class="art box">${ballot}</div>
      <div class="copy">
        <h2>Then they wanted awards. And a vote I couldn't peek at.</h2>
        <p>It remembers that you voted. It never writes down who for, so there's nothing for me to look up, even when they beg.</p>
      </div>`,
  },
  {
    id: 'portal', ink: '#fff',
    html: `
      <div class="art phones">${clip(1, 'Signing in with four digits and choosing a PIN')}${clip(2, 'Finding and downloading a flyer')}${clip(3, 'Voting for a class award')}</div>
      <div class="copy"><h2>Four digits and you're in.</h2><p>Your flyer, your vote, the winners. Made for the phone in your hand during a boring lecture.</p></div>`,
  },
  {
    id: 'end', ink: BLUE,
    html: `
      <img class="art real real--tech" src="${IMG}/cscfyb-flyer-tech.webp" alt="The blue version of the flyer, with laptop stickers on the corner" loading="lazy">
      <div class="copy">
        <h2>We needed flyers. We ended up with a portal.</h2>
        {{links}}
        <p class="st-built">Laravel, React, TypeScript, Redis, and a real browser on the server taking the photo of every flyer.</p>
      </div>`,
  },
];
