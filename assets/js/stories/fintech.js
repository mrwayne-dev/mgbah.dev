/**
 * fintech.js: Kolanut, a demo bank, told on banknote paper.
 * One ₦5,000 note goes from Michael to Kemi. The name, the people and the
 * balances are invented, and so is the note, which says so on the front.
 * To rename the demo: the text here, `name` in data/projects.js, config/meta.php,
 * and the recordings in assets/video/kolanut-*.mp4.
 */

export const css = 'fintech';

const IMG = '/assets/images/projects/work';
const INK = '#3a0f3d', PAPER = '#f8dfe8';

// ── Engraving ───────────────────────────────────────────────────────────────

let uid = 0;
/**
 * A guilloche rosette: one wavy ring, repeated at small turns until the lines
 * weave. It is the pattern real notes use because it is miserable to copy.
 */
const rosette = ({ petals = 12, r = 100, wave = 26, wave2 = 9, turns = 14, w = 0.7, color = INK }) => {
  const id = `g${++uid}`; let d = '';
  for (let i = 0; i <= 300; i++) {
    const t = (i / 300) * Math.PI * 2;
    const k = r + wave * Math.sin(petals * t) + wave2 * Math.sin(petals * 3 * t);
    d += `${i ? 'L' : 'M'}${(k * Math.cos(t)).toFixed(1)} ${(k * Math.sin(t)).toFixed(1)}`;
  }
  return `<g fill="none" stroke="${color}" stroke-width="${w}"><path id="${id}" d="${d}Z"/>${Array.from({ length: turns - 1 }, (_, i) => `<use href="#${id}" transform="rotate(${((i + 1) * 360) / petals / turns})"/>`).join('')}</g>`;
};

/** A woven ribbon, for borders. */
const ribbon = (len, { amp = 9, period = 60, lines = 7, w = 0.7, color = INK } = {}) => Array.from({ length: lines }, (_, l) => {
  let d = '';
  for (let x = 0; x <= len; x += 4) d += `${x ? 'L' : 'M'}${x} ${(amp * Math.sin((x / period) * Math.PI * 2 + (l * Math.PI * 2) / lines)).toFixed(1)}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
}).join('');

const naira = '<tspan class="nr">₦</tspan>';

/** The note itself. 760 x 340. */
const note = `
  <rect width="760" height="340" fill="${PAPER}"/>
  <rect width="760" height="340" fill="#f5b9a6" opacity=".35"/>
  <g transform="translate(560 170)">${rosette({ petals: 16, r: 98, wave: 24, wave2: 8, turns: 12, color: '#0b7a75' })}${rosette({ petals: 10, r: 46, wave: 16, wave2: 5, turns: 10, color: '#f0502b' })}</g>
  <g transform="translate(120 170)" opacity=".55">${rosette({ petals: 9, r: 70, wave: 34, wave2: 6, turns: 10, color: '#c2447f' })}</g>
  <g transform="translate(14 22)">${ribbon(732)}</g><g transform="translate(14 318)">${ribbon(732)}</g>
  <rect x="7" y="7" width="746" height="326" fill="none" stroke="${INK}" stroke-width="2.5"/><rect x="13" y="37" width="734" height="266" fill="none" stroke="${INK}" stroke-width="1"/>
  <text x="34" y="222" class="roz" font-size="170" letter-spacing="-6" fill="${INK}">5000</text>
  <text x="38" y="76" font-size="19" font-weight="600" fill="${INK}">Specimen, no value</text>
  <text x="38" y="280" font-size="17" font-weight="600" fill="${INK}">Five thousand naira, sample data</text>
  <text x="560" y="194" class="roz" font-size="74" text-anchor="middle" fill="${INK}">${naira}5k</text>
  <text x="424" y="76" font-size="19" font-weight="700" text-anchor="end" fill="#c93210" letter-spacing="1">MG 0005000</text>`;
const noteSVG = `<svg viewBox="0 0 760 340">${note}</svg>`;

const vault = `
  <svg viewBox="-300 -300 600 600">
    <circle r="296" fill="#2a0a2d"/><circle r="272" fill="${PAPER}"/>
    <circle r="272" fill="none" stroke="${INK}" stroke-width="5"/>
    <g class="spin">
      ${rosette({ petals: 24, r: 214, wave: 30, wave2: 10, turns: 10, w: 0.9 })}
      ${rosette({ petals: 12, r: 132, wave: 32, wave2: 9, turns: 12, w: 0.9, color: '#c2447f' })}
      <circle r="84" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
      ${[0, 60, 120].map(a => `<g transform="rotate(${a})"><rect x="-150" y="-9" width="300" height="18" rx="9" fill="${INK}"/><circle cx="-150" r="21" fill="#f0502b"/><circle cx="150" r="21" fill="#f0502b"/></g>`).join('')}
      <circle r="40" fill="${INK}"/><circle r="17" fill="#f0502b"/>
    </g>
    ${Array.from({ length: 24 }, (_, i) => `<circle r="6" cx="284" transform="rotate(${i * 15})" fill="#c98fb6"/>`).join('')}
  </svg>`;

const money = kobo => '₦' + (kobo / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 });

// ── The story ───────────────────────────────────────────────────────────────

export const slides = [
  {
    id: 'cover', ink: INK,
    html: `
      <div class="art fx-sheet" aria-hidden="true">
        <svg class="fx-ros fx-ros--a" viewBox="-190 -190 380 380">${rosette({ petals: 18, r: 126, wave: 40, wave2: 12, turns: 16, w: 0.55, color: '#0b7a75' })}</svg>
        <svg class="fx-ros fx-ros--b" viewBox="-190 -190 380 380">${rosette({ petals: 10, r: 104, wave: 58, wave2: 9, turns: 16, w: 0.55, color: '#e2457d' })}</svg>
      </div>
      <div class="art fx-frame" aria-hidden="true"></div>
      <span class="art fx-serial" aria-hidden="true">MG 0005000</span>
      <span class="art fx-big" aria-hidden="true">₦5000</span>
      <div class="copy">
        <h1>Could I build the hard part of a bank?</h1>
        <p>Kolanut is the demo I built to find out. This is one ₦5,000 transfer, start to finish.</p>
      </div>`,
  },
  {
    id: 'app', ink: INK,
    html: `
      <svg class="art fx-app-ros" viewBox="-190 -190 380 380" aria-hidden="true">${rosette({ petals: 18, r: 126, wave: 40, wave2: 12, turns: 16, w: 0.55, color: '#0b7a75' })}</svg>
      <figure class="art fx-desk"><video data-desktop muted loop playsinline preload="none" poster="${IMG}/kolanut-app.webp" aria-label="Michael sends Kemi ₦5,000 from his Kolanut dashboard and opens the receipt"><source src="/assets/video/kolanut-desktop.mp4" type="video/mp4"></video></figure>
      <figure class="art fx-phone"><video data-phone muted loop playsinline preload="none" poster="${IMG}/kolanut-app-phone.webp" aria-label="Kemi's phone: her balance goes from ₦9,000 to ₦14,000 when the money lands"><source src="/assets/video/kolanut-phone.mp4" type="video/mp4"></video></figure>
      <div class="copy">
        <h2>I'm sending Kemi lunch money.</h2>
        <p>My screen, and her phone. Watch hers when I type my PIN. The people and the balances are made up.</p>
      </div>`,
  },
  {
    id: 'nowhere', ink: PAPER,
    html: `
      <div class="art fx-shreds" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<span style="--i:${i}">${i ? noteSVG.replace(/ id="g\d+"/g, '') : noteSVG}</span>`).join('')}</div>
      <div class="copy">
        <h2>₦5,000 leaves you. For a moment, nobody has it.</h2>
        <p>It's out of your wallet and it hasn't reached Kemi's. If the app dies right there, five thousand naira is gone. Drawing screens is easy. That moment is the job.</p>
      </div>`,
  },
  {
    id: 'decimals', ink: INK,
    html: `
      <p class="art fx-digits" aria-label="0.30000000000000004"><span>0.300</span><span>00000</span><span>00000</span><span>0000<b>4</b></span></p>
      <div class="copy">
        <h2>Ask a computer what 0.1 + 0.2 is.</h2>
        <p>That little 4 at the end is how money goes missing. So the app never holds a decimal. ₦5,000 is stored as 500000 kobo, a whole number, and the point only appears when a person is looking at it.</p>
      </div>`,
  },
  {
    id: 'door', ink: '#2a0a2d',
    html: `
      <div class="art fx-vault">${vault}</div>
      <div class="copy">
        <h2>Then I gave the money one door.</h2>
        <p>Lock the wallet. Write down who gave. Write down who got. Unlock. Every kobo in the app moves through those four steps, and I left it no other way in.</p>
      </div>`,
  },
  {
    id: 'ledger', ink: INK, wait: true,
    html: `
      <div class="copy">
        <h2>Send Kemi something.</h2>
        <p>Every line gets an opposite line. Add them all up and it should come to zero, always. Try sending more than you have.</p>
        <div class="fx-send" data-interactive role="group" aria-label="Send to Kemi">
          <button type="button" data-send="500000">Send ₦5,000</button>
          <button type="button" data-send="1200000">Send ₦12,000</button>
          <button type="button" data-send="9000000">Send ₦90,000</button>
        </div>
      </div>
      <div class="art fx-printer">
        <div class="fx-slot" aria-hidden="true"></div>
        <div class="fx-receipt" aria-live="polite">
          <p class="fx-bal"><span>You</span><b data-you></b></p>
          <p class="fx-bal"><span>Kemi</span><b data-kemi></b></p>
          <ol data-rows></ol>
          <p class="fx-sum"><span>Adds up to</span><b data-sum></b></p>
          <small>Sample data</small>
        </div>
      </div>`,
    init(el) {
      const $ = s => el.querySelector(s);
      const bal = { you: 2500000, kemi: 400000 }; let rows = [], sum = 0;
      const draw = () => {
        $('[data-you]').textContent = money(bal.you);
        $('[data-kemi]').textContent = money(bal.kemi);
        $('[data-sum]').textContent = money(sum);
        $('[data-rows]').innerHTML = rows.slice(-3).map(r => (r.no
          ? `<li class="no"><span>${money(r.amount)} refused</span><b>nothing written</b></li>`
          : `<li><span>You</span><b>−${money(r.amount)}</b></li><li><span>Kemi</span><b>+${money(r.amount)}</b></li>`)).join('') || '<li><span>Waiting for you</span></li>';
      };
      el.querySelectorAll('[data-send]').forEach(b => b.addEventListener('click', () => {
        const amount = Number(b.dataset.send), no = amount > bal.you;
        if (!no) { bal.you -= amount; bal.kemi += amount; sum += -amount + amount; }
        rows.push({ amount, no });
        draw();
        const paper = $('.fx-receipt'); paper.classList.remove('is-new'); void paper.offsetWidth; paper.classList.add('is-new');
      }));
      draw();
    },
  },
  {
    id: 'race', ink: INK,
    html: `
      <div class="art fx-lane fx-lane--a" aria-hidden="true">${noteSVG.replace(/ id="g\d+"/g, '')}<b>Paid</b></div>
      <div class="art fx-lane fx-lane--b" aria-hidden="true">${noteSVG.replace(/ id="g\d+"/g, '')}<b>Declined</b></div>
      <div class="copy">
        <h2>Two payments, one wallet, the same second.</h2>
        <p>The first one holds the wallet shut. The second has to wait, look again, and finds there isn't enough left. I wrote tests whose whole job is to cheat this, and they keep losing.</p>
      </div>`,
  },
  {
    id: 'features', ink: INK,
    html: `
      <div class="art fx-leaflet" aria-hidden="true">${noteSVG.replace(/ id="g\d+"/g, '')}<i style="--x:0%;--y:19%"></i><i style="--x:52.5%;--y:78%"></i><i style="--x:74%;--y:12%"></i><i style="--x:100%;--y:19%"></i></div>
      <ol class="art fx-points">
        <li><b>A password</b>and a code from your phone, if you switch it on</li>
        <li><b>A PIN or passkey</b>before any money moves</li>
        <li><b>Five quiet minutes</b>and it locks itself</li>
        <li><b>No link can pay</b>a test walks every page to make sure</li>
      </ol>
      <div class="copy"><h2>A note has security features. So does this.</h2></div>`,
  },
  {
    id: 'end', ink: PAPER,
    html: `
      <div class="art fx-ghost" aria-hidden="true"><svg viewBox="-190 -190 380 380">${rosette({ petals: 14, r: 118, wave: 46, wave2: 12, turns: 18, w: 0.6, color: '#e2457d' })}</svg></div>
      <figure class="art fx-got"><img src="${IMG}/kolanut-receipt.webp" alt="Kemi's receipt: plus ₦5,000 from Michael M., completed, for lunch" loading="lazy"></figure>
      <div class="copy">
        <h2>Kemi got her ₦5,000.</h2>
        <p>Kolanut is a demo, with a made-up name and made-up people. The arithmetic is real, and that was the part I wanted to prove.</p>
        {{links}}
        <p class="st-built">Laravel, React, TypeScript, MySQL, passkeys, and Pest for the cheating.</p>
      </div>`,
  },
];
