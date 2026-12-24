/**
 * idcard.js: NIIT ID System, told with the card itself.
 * One card on a lanyard: made by hand, then by form, then measured, then marked.
 * Every name on a card here is invented or typed by the person reading.
 */

export const css = 'idcard';

const IMG = '/assets/images/projects/work';
const INK = '#101114';

// ── The card ────────────────────────────────────────────────────────────────

const person = (bg = '#c9ced6', fg = '#6d7684') => `<svg viewBox="0 0 100 110"><rect width="100" height="110" fill="${bg}"/><circle cx="50" cy="44" r="22" fill="${fg}"/><path d="M8 110q4-36 42-36t42 36z" fill="${fg}"/></svg>`;

/** Squares that look like a QR code and go nowhere. */
const qr = (() => {
  const n = 21; let s = 5, d = '';
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const eye = (x, y) => (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!eye(x, y) && r() > 0.52) d += `M${x} ${y}h1v1h-1z`;
  [[0, 0], [14, 0], [0, 14]].forEach(([x, y]) => { d += `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`; });
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${d}" fill="#101114" fill-rule="evenodd"/></svg>`;
})();

const card = ({ name = 'Your name', exp = 'Dec 2028', cls = '' } = {}) => `
  <div class="idk ${cls}">
    <i class="idk__slot"></i>
    <span class="idk__head">Student</span>
    <span class="idk__photo">${person()}</span>
    <strong data-name>${name}</strong>
    <span>Software Engineering</span>
    <span class="idk__foot"><span>Expires<b data-exp>${exp}</b></span><span class="idk__qr">${qr}</span></span>
    <small>Sample card</small>
  </div>`;

const strap = '<div class="strap"><i></i><i></i><b></b></div>';

const HAND = [
  ['Ada B.', 'a', '#fff'], ['TOBE MARTINS', 'b', '#eef3ff'], ['ngozi', 'c', '#fffbe6'], ['Sam O', 'd', '#fff'], ['R. Bassey', 'e', '#f1fff4'],
];

const MARKS = [
  ['Who can open the admin page?', 'Anybody with the link', 'No login at all'],
  ['What does an expired card say?', 'Valid', 'Nothing was checking the date'],
  ['What is this project called?', 'Some other project', 'Left over in the page title'],
];

// ── The story ───────────────────────────────────────────────────────────────

export const slides = [
  {
    id: 'cover', ink: INK,
    html: `
      <div class="art huge" aria-hidden="true">NIIT<br>ID</div>
      <div class="art hang" aria-hidden="true">${strap}${card({ name: 'NIIT ID System' })}</div>
      <div class="copy">
        <h1 class="sr">NIIT ID System</h1>
        <p>The school that taught me needed ID cards. They knew who to call.</p>
      </div>`,
  },
  {
    id: 'hand', ink: '#fff',
    html: `
      <div class="art spread" aria-hidden="true">${HAND.map(([n, k, bg]) => `<div class="hc hc--${k}" style="background:${bg}"><em>NIIT</em>${person(k === 'c' ? '#ddd' : '#b9c4d4', '#596579')}<b>${n}</b><span>Exp ${{ a: '12/24', b: 'DEC. 2025', c: 'next yr', d: '??', e: '3-2025' }[k]}</span></div>`).join('')}</div>
      <div class="copy">
        <h2>Every card was made by hand.</h2>
        <p>No two came out the same. And an expired one looked exactly like a good one, so the date on it was more of a suggestion.</p>
      </div>`,
  },
  {
    id: 'nights', ink: INK,
    html: `
      <div class="art press" aria-hidden="true"><div class="press__out">${card({ name: 'Ada Brown' })}${card({ name: 'Tobe Martins' })}${card({ name: 'Ngozi Cole' })}</div><div class="press__body"><i></i><i></i><b></b></div></div>
      <div class="copy">
        <h2>Two nights later, it was a form.</h2>
        <p>I started at 1:21 on a Tuesday morning. By Wednesday night you could type a student's details, watch the card fill itself in, and print it.</p>
      </div>`,
  },
  {
    id: 'make', ink: INK, wait: true,
    html: `
      <div class="copy">
        <h2>Make yourself one.</h2>
        <p>Then change the year and scan it again.</p>
        <div class="maker" data-interactive>
          <label><span>Your name</span><input type="text" maxlength="26" placeholder="Type it here" autocomplete="off" spellcheck="false"></label>
          <div class="years" role="group" aria-label="Expiry year"><button type="button" data-year="2028" aria-pressed="true">Expires 2028</button><button type="button" data-year="2025" aria-pressed="false">Expired 2025</button></div>
          <button type="button" class="scan">Scan it</button>
        </div>
      </div>
      <div class="art hang hang--live">${strap}${card()}<i class="beam"></i><output class="verdict" aria-live="polite"></output></div>`,
    init(el, { still }) {
      const $ = s => el.querySelector(s);
      let year = 2028;
      const clear = () => { $('.verdict').textContent = ''; $('.verdict').className = 'verdict'; };
      $('input').addEventListener('input', e => { $('[data-name]').textContent = e.target.value.trim() || 'Your name'; clear(); });
      el.querySelectorAll('[data-year]').forEach(b => b.addEventListener('click', () => {
        year = Number(b.dataset.year); $('[data-exp]').textContent = `Dec ${year}`;
        el.querySelectorAll('[data-year]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); clear();
      }));
      $('.scan').addEventListener('click', () => {
        clear(); const beam = $('.beam'); beam.classList.remove('go'); void beam.offsetWidth; beam.classList.add('go');
        setTimeout(() => {
          const ok = new Date(year, 11, 31) > new Date();
          $('.verdict').textContent = ok ? 'Valid' : 'Expired'; $('.verdict').classList.add(ok ? 'is-ok' : 'is-bad');
        }, still ? 0 : 900);
      });
    },
  },
  {
    id: 'mm', ink: INK,
    html: `
      <div class="art plate" aria-hidden="true">
        ${card({ name: 'Ada Brown' })}
        <span class="dim dim--w">54 mm</span><span class="dim dim--h">86 mm</span>
        <i class="crop crop--a"></i><i class="crop crop--b"></i><i class="crop crop--c"></i><i class="crop crop--d"></i>
        <div class="inks"><i></i><i></i><i></i><i></i></div>
      </div>
      <div class="copy">
        <h2>Then the printer had an opinion.</h2>
        <p>Screens think in pixels and printers think in millimetres, and my first print didn't match what I'd drawn. So I built the preview and the PDF from the same measurements and kept printing until they agreed.</p>
      </div>`,
  },
  {
    id: 'marked', ink: '#fff',
    html: `
      <div class="art script">
        <header><b>NIIT ID System</b><span>Marked by: me, April 2026</span></header>
        <ol>${MARKS.map(([q, a, note], i) => `<li style="--i:${i}"><span>${q}</span><em>${a}</em><i aria-hidden="true"><svg viewBox="0 0 60 60"><path d="M8 10q22 18 44 42M52 8Q28 28 8 54" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg></i><strong>${note}</strong></li>`).join('')}</ol>
        <b class="score">0/3</b>
      </div>
      <div class="copy">
        <h2>Five months later, I marked my own work.</h2>
        <p>I came back to it knowing more, and I was not kind. It worked, it looked fine, and the door had no lock. All three are fixed now.</p>
      </div>`,
  },
  {
    id: 'real', ink: INK,
    html: `
      <figure class="art idv idv--desk"><video data-desktop muted loop playsinline preload="none" poster="${IMG}/niit-app.webp" aria-label="Filling the student form while the ID card preview updates beside it"><source src="/assets/video/niit-desktop.mp4" type="video/mp4"></video></figure>
      <figure class="art idv idv--phone"><video data-phone muted loop playsinline preload="none" poster="${IMG}/niit-app-phone.webp" aria-label="Checking a card on a phone"><source src="/assets/video/niit-phone.mp4" type="video/mp4"></video></figure>
      <div class="copy"><h2>The real one, filling itself in.</h2><p>Ada is made up. Her card still gets checked.</p></div>`,
  },
  {
    id: 'end', ink: INK,
    html: `
      <div class="art hang hang--end" aria-hidden="true">${strap}${card({ name: 'Michael Mgbah', exp: 'Never' })}</div>
      <div class="copy">
        <h2>I learned there. I taught there. I built for them.</h2>
        {{links}}
        <p class="st-built">PHP, MySQL, JavaScript, FPDF, and a QR code that tells the truth.</p>
      </div>`,
  },
];
