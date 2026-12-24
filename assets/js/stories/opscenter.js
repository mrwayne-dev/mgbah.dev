/**
 * opscenter.js: One night in the life of my servers.
 * Every lit window is something I look after. Each slide has a time on it,
 * because the story is the night. All hosts and messages are invented.
 */

export const css = 'opscenter';

const IMG = '/assets/images/projects/work';
const WHITE = '#ffffff';

// ── The city ────────────────────────────────────────────────────────────────

/** Small repeatable random, so the city is the same city on every slide. */
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** A street of buildings with windows. Same seed, same street. */
function city({ seed = 7, w = 1600, h = 560, lit = 0.62, front = '#0a1033', back = '#17225e', glass = '#202c74' } = {}) {
  const r = rng(seed); let far = '', near = '', win = '';
  for (let x = -20; x < w;) {
    const bw = 50 + r() * 90, bh = 150 + r() * 250;
    far += `<rect x="${x | 0}" y="${(h - bh) | 0}" width="${(bw + 1) | 0}" height="${bh | 0}"/>`;
    if (r() > 0.72) far += `<path d="M${(x + bw / 2) | 0} ${(h - bh) | 0}v-${(40 + r() * 60) | 0}" stroke="${back}" stroke-width="3"/>`;
    x += bw;
  }
  for (let x = -10, k = 0; x < w; k++) {
    const cols = 3 + (r() * 4 | 0), rows = 4 + (r() * 9 | 0);
    const cw = 21, ch = 29, bw = cols * cw + 20, bh = rows * ch + 30, y = h - bh;
    near += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}"/>`;
    const roof = r();                                                    // what's on the roof
    if (roof < 0.3) near += `<path d="M${x + 18} ${y}v-16h34v16zM${x + 15} ${y - 42}h40v28h-40z"/>`;                       // water tank
    else if (roof < 0.5) near += `<path d="M${x + bw / 2} ${y}v-64M${x + bw / 2 - 12} ${y - 40}h24M${x + bw / 2 - 8} ${y - 52}h16" stroke="${front}" stroke-width="3.5"/>`; // mast
    else if (roof < 0.65) near += `<path d="M${x + bw - 34} ${y}v-12a17 17 0 0117-17" fill="none" stroke="${front}" stroke-width="5"/>`;        // dish
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const on = r() < lit;
      win += `<rect class="w${on ? ' on' : ''}" x="${x + 13 + i * cw}" y="${y + 17 + j * ch}" width="13" height="17"/>`;
    }
    const gap = r() > 0.6 ? 34 : 6;
    if (gap > 20) near += palm(x + bw + 17, h, 90 + r() * 60, r, front);
    x += bw + gap;
  }
  return `<svg class="city" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice"><g fill="${back}">${far}</g><g fill="${front}">${near}</g><g class="wins" fill="${glass}">${win}</g></svg>`;
}
const palm = (x, h, t, r, c) => `<g transform="translate(${x} ${h - t})" fill="none" stroke="${c}" stroke-linecap="round"><path d="M0 0q8 ${t / 2} 2 ${t}" stroke-width="6"/>${[-155, -120, -85, -50, -20, 190].map(a => { const q = (a * Math.PI) / 180, l = 30 + r() * 12; return `<path d="M0 0Q${(l * 0.7 * Math.cos(q)).toFixed(0)} ${(l * 0.9 * Math.sin(q)).toFixed(0)} ${(l * Math.cos(q)).toFixed(0)} ${(l * Math.sin(q) + 16).toFixed(0)}" stroke-width="5"/>`; }).join('')}</g>`;

const clock = t => `<time class="art clock">${t}</time>`;
const moon = '<div class="art moon" aria-hidden="true"></div>';

const LABELS = [['Servers', 12, 40], ['Websites', 30, 58], ['Certificates', 49, 34], ['Domains', 66, 62], ['DNS', 80, 42], ['Mail', 92, 66]];

/** A paper plane, nose to the right, flown along the dotted line. */
const plane = '<path d="M-58-22L60 0-58 26l14-22z" fill="#fff"/><path d="M60 0L-44 4l-8 30 24-18z" fill="#b9c3ff"/>';

// ── The story ───────────────────────────────────────────────────────────────

export const slides = [
  {
    id: 'cover', ink: WHITE,
    html: `
      ${moon}<div class="art street">${city({ seed: 11 })}</div>
      ${clock('23:00')}
      <div class="copy">
        <h1>opscenter</h1>
        <p>One night, and the thing that stays awake so I don't have to.</p>
      </div>`,
  },
  {
    id: 'client', ink: WHITE,
    html: `
      <div class="art street">${city({ seed: 11 })}</div>
      ${clock('23:48')}
      <div class="art chat" aria-hidden="true">
        <p style="--i:0">Good evening</p>
        <p style="--i:1">Please is the site down?</p>
        <p style="--i:2">or is it only me</p>
        <span class="typing"><i></i><i></i><i></i></span>
      </div>
      <div class="copy">
        <h2>This is how I used to find out.</h2>
        <p>From a client. Which means their customers saw it first, then they saw it, then they were kind enough to tell me.</p>
      </div>`,
  },
  {
    id: 'windows', ink: WHITE,
    html: `
      <div class="art street">${city({ seed: 23, lit: 0.8 })}</div>
      ${clock('00:30')}
      <ul class="art tags" aria-hidden="true">${LABELS.map(([t, x, y], i) => `<li style="--x:${x}%;--y:${y}%;--i:${i}">${t}</li>`).join('')}</ul>
      <div class="copy">
        <h2>Every window is something I look after.</h2>
        <p>Each one came with its own panel and its own login. Nobody checks ten panels before bed. I definitely don't.</p>
      </div>`,
  },
  {
    id: 'dark', ink: WHITE, wait: true,
    html: `
      <div class="art street" data-interactive>${city({ seed: 31, lit: 0.9 })}</div>
      ${clock('02:14')}
      <div class="copy">
        <h2>So I taught the city to call me.</h2>
        <p>Tap any lit window to take that site down.</p>
        <button type="button" class="put-out" data-interactive>Pick one for me</button>
      </div>
      <ol class="art log" aria-live="polite"></ol>`,
    init(el, { signal }) {
      const log = el.querySelector('.log'), time = el.querySelector('.clock');
      const timers = new Set(); let busy = false;
      const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); };
      signal.addEventListener('abort', () => timers.forEach(clearTimeout));
      const say = (t, text, cls = '') => {
        time.textContent = t;
        const li = document.createElement('li'); li.className = cls;
        li.innerHTML = `<time>${t}</time><span>${text}</span>`; log.append(li);
      };
      function down(win) {
        if (busy || !win) return;
        busy = true; log.replaceChildren();
        win.classList.add('dead');
        say('02:14', 'A site didn\u2019t answer. Could be a hiccup, so I\u2019m not waking anybody.');
        later(() => say('02:19', 'Checked again. Still nothing.'), 1900);
        later(() => { say('02:19', 'Two in a row. Calling Michael.', 'loud'); el.classList.add('alarm'); }, 3500);
        later(() => { win.classList.remove('dead'); win.classList.add('on'); el.classList.remove('alarm'); say('02:31', 'Back on. It was down for 17 minutes, and the client is still asleep.', 'good'); busy = false; }, 6600);
      }
      el.querySelector('.city').addEventListener('click', e => {
        // A finger is bigger than a window: take the nearest lit one.
        let best = null, near = 40 ** 2;
        el.querySelectorAll('.w.on:not(.dead)').forEach(w => {
          const b = w.getBoundingClientRect(), d = (b.x + b.width / 2 - e.clientX) ** 2 + (b.y + b.height / 2 - e.clientY) ** 2;
          if (d < near) { near = d; best = w; }
        });
        down(best);
      });
      el.querySelector('.put-out').addEventListener('click', () => {
        const all = [...el.querySelectorAll('.w.on:not(.dead)')].filter(w => {
          const b = w.getBoundingClientRect(); return b.x > innerWidth * 0.12 && b.right < innerWidth * 0.88 && b.bottom < innerHeight - 90;
        });
        down(all[Math.floor(Math.random() * all.length)]);
      });
    },
  },
  {
    id: 'letter', ink: WHITE,
    html: `
      <div class="art street">${city({ seed: 43, lit: 0.4 })}</div>
      ${clock('04:00')}
      <svg class="art loop" viewBox="0 0 1000 420" aria-hidden="true">
        <path id="op-loop" d="M60 380C120 120 330 40 480 150S420 360 330 270 620 10 940 330" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 14" stroke-linecap="round" opacity=".6"/>
        <g data-plane transform="translate(940 330) rotate(44)">${plane}</g>
        <g data-flying visibility="hidden">${plane}<animateMotion dur="3.8s" rotate="auto" fill="freeze" begin="indefinite" calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".4 0 .4 1"><mpath href="#op-loop"/></animateMotion></g>
      </svg>
      <div class="copy">
        <h2>At four, it writes itself a letter.</h2>
        <p>A real email, sent out and waited for, every four hours. If it lands in spam or never comes back, I find out before somebody's invoice does the same.</p>
      </div>`,
    init(el, { still }) {
      if (still) return;
      el.querySelector('[data-plane]').remove();
      const fly = el.querySelector('[data-flying]');
      el.addEventListener('slide:show', () => { fly.setAttribute('visibility', 'visible'); fly.querySelector('animateMotion').beginElement(); });
    },
  },
  {
    id: 'epoch', ink: WHITE,
    html: `
      <div class="art odo" aria-hidden="true"><b class="odo__a">03:14:07</b><b class="odo__b">20:45:52</b><span class="odo__a">19 January 2038</span><span class="odo__b">13 December 1901</span></div>
      <div class="copy">
        <h2>Then it found a night that doesn't exist yet.</h2>
        <p>Some certificates refused to save. Older date columns count seconds, and on this exact second they run out of room and fall back to 1901. A few certificates expire after that, so I moved to a column that can hold them.</p>
      </div>`,
  },
  {
    id: 'morning', ink: '#1a1245',
    html: `
      <div class="art sun" aria-hidden="true"></div>
      <div class="art street">${city({ seed: 11, lit: 0.08, front: '#3a2a78', back: '#e88a6a', glass: '#5a49a0' })}</div>
      ${clock('07:00')}
      <div class="art mail">
        <strong>Good morning</strong>
        <ul><li>42 sites answered all night</li><li>One was down for 17 minutes</li><li>A domain runs out in 21 days</li></ul>
        <small>Sample data</small>
      </div>
      <div class="copy">
        <h2>Everything else waited for morning.</h2>
        <p>If everything is urgent I'll end up muting all of it. So the phone is for real trouble, and the rest fits in one short email a day.</p>
      </div>`,
  },
  {
    id: 'room', ink: WHITE,
    html: `
      <figure class="art screen"><video data-desktop muted loop playsinline preload="none" poster="${IMG}/opscenter-app.webp" aria-label="The opscenter dashboard with sample servers and sites"><source src="/assets/video/opscenter-desktop.mp4" type="video/mp4"></video></figure>
      <figure class="art hand-held"><video data-phone muted loop playsinline preload="none" poster="${IMG}/opscenter-app-phone.webp" aria-label="The same dashboard on a phone"><source src="/assets/video/opscenter-phone.mp4" type="video/mp4"></video></figure>
      <div class="copy"><h2>This is the room it all happens in.</h2><p>The real dashboard, with made-up servers.</p></div>`,
  },
  {
    id: 'end', ink: '#1a1245',
    html: `
      <div class="art sun" aria-hidden="true"></div>
      <div class="art street">${city({ seed: 23, lit: 0.05, front: '#3a2a78', back: '#e88a6a', glass: '#5a49a0' })}</div>
      <div class="copy">
        <h2>I'm still building this one. It keeps finding me work.</h2>
        {{links}}
        <p class="st-built">Laravel, React, TypeScript, Redis, SSH, and Telegram for the 2am calls.</p>
      </div>`,
  },
];
