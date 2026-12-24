/**
 * africhart.js: AfriChart EMR, told with paper.
 * A clinic that runs on folders, and what happened when I moved it off them.
 * Every patient, clinic and amount here is invented.
 */

export const css = 'africhart';
export const cta = { href: 'https://africhartemr.com', label: 'Visit AfriChart' };

const IMG = '/assets/images/projects/work';
const INK = '#10352a';

// ── Drawings ────────────────────────────────────────────────────────────────

const NAMES = ['A. Brown', 'T. Martins', 'N. Cole', 'S. Okoro', 'R. Bassey', 'F. Hart', 'B. Obi', 'K. Danladi', 'O. Eze', 'J. Pepple', 'M. Sani', 'C. Amadi', 'D. Briggs', 'I. Musa'];

/** One folder seen from its edge: cover, papers sticking out, name tab. */
const slab = (i, y) => {
  const lean = [0, 14, -9, 22, 4, -16, 10, 26, -4, 16, -20, 6, 18, -10][i % 14];
  const papers = 2 + (i * 7) % 4;
  const h = 15 + papers * 3.4;
  const tab = 70 + (i * 137) % 360;
  const turn = [0, .5, -.6, .3, -.3, .8, -.4][i % 7];
  return {
    h,
    svg: `<g transform="translate(${lean} ${y}) rotate(${turn} 320 0)">
      <rect x="4" y="${h - 1}" width="640" height="7" rx="3" fill="#0b2a20" opacity=".22"/>
      <rect x="12" y="4" width="616" height="${h - 8}" fill="#b7c6bf"/>
      <rect width="640" height="8" rx="3" fill="#d9a548"/>
      ${Array.from({ length: papers }, (_, k) => `<rect x="${8 + (k * 11 + i * 5) % 20}" y="${6 + k * 3.4}" width="${618 + (k * 9 + i * 3) % 24}" height="2.6" fill="${k % 2 ? '#fff' : '#dfe6e2'}"/>`).join('')}
      <rect y="${h - 9}" width="640" height="9" rx="3" fill="#efc06a"/>
      <rect y="${h - 9}" width="640" height="2" fill="#f8d694"/>
      <g transform="translate(${tab} ${h - 6})"><path d="M0 0h112l-7 19H7z" fill="#efc06a"/><rect x="10" y="1" width="92" height="14" fill="#fff"/><text x="16" y="13.5" class="hand" font-size="19" fill="#2b41b5">${NAMES[i % NAMES.length]}</text></g>
    </g>`,
  };
};

const pile = n => {
  let y = 0; const out = [];
  for (let i = 0; i < n; i++) { const s = slab(i, y); out.push(`<g class="slab" style="--i:${n - i}">${s.svg}</g>`); y += s.h + 5; }
  return `<svg viewBox="-20 0 690 ${Math.round(y)}" aria-hidden="true">${out.reverse().join('')}</svg>`;
};

const openFolder = `
  <svg viewBox="0 0 780 640" aria-hidden="true">
    <path d="M30 70h210l26-34h180l26 34h276q12 0 12 12v520q0 12-12 12H30q-12 0-12-12V82q0-12 12-12z" fill="#cf9b40"/>
    <g transform="rotate(-1.4 380 330)"><rect x="52" y="86" width="676" height="506" fill="#e9efec"/></g>
    <g transform="rotate(.8 380 330)">
      <rect x="48" y="82" width="676" height="506" fill="#fbfdfc"/>
      <text x="84" y="136" class="form" font-size="30" font-weight="800">Patient card</text>
      <g stroke="#9fb8ad" stroke-width="1.5">${[190, 238, 286].map(y => `<path d="M84 ${y}h400"/>`).join('')}${[372, 416, 460, 504, 548].map(y => `<path d="M84 ${y}h604"/>`).join('')}</g>
      <g class="form" font-size="15" fill="#4c6b5f"><text x="84" y="183">Name</text><text x="84" y="231">Phone</text><text x="84" y="279">Allergies</text></g>
      <g class="hand write" fill="#2b41b5" font-size="44">
        <text x="170" y="184">Ada Brown</text><text x="170" y="232">0800 000 0000</text><text x="170" y="280">ask her again</text>
        <text x="90" y="368">fever, 3 days. BP 120/80</text><text x="90" y="412">malaria, gave Coartem</text><text x="90" y="456">come back Tuesday</text><text x="90" y="500">came Thursday</text>
      </g>
      <g transform="translate(540 118) rotate(3)"><rect width="140" height="164" fill="#b9cfc5"/><circle cx="70" cy="66" r="31" fill="#53776a"/><path d="M12 164q6-58 58-58t58 58z" fill="#53776a"/></g>
      <path d="M598 92v54q0 11 10 11t10-11V84q0-18-17-18t-17 18v66" fill="none" stroke="#8a9a94" stroke-width="5" stroke-linecap="round"/>
    </g>
    <g class="ring" fill="none" stroke="#8a5a2b"><circle cx="642" cy="470" r="70" stroke-width="9" opacity=".22"/><circle cx="642" cy="470" r="63" stroke-width="2" opacity=".35"/></g>
    <g class="note" transform="translate(470 388) rotate(-7)"><rect width="190" height="172" fill="#0b2a20" opacity=".16" x="6" y="9"/><path d="M0 0h190v150l-24 22H0z" fill="#ffd84d"/><path d="M190 150l-24 22v-22z" fill="#d9b02c"/><text class="hand" font-size="58" fill="#c7261b" x="16" y="70">who paid</text><text class="hand" font-size="58" fill="#c7261b" x="16" y="122">for this?</text></g>
  </svg>`;

const VISIT = [
  ['Front desk', 'Checked in', '7:42 am'],
  ['Nurse', 'Vitals', '38.1°C, 118/79'],
  ['Doctor', 'Consultation', 'Malaria, 3 days'],
  ['Billing', 'Invoice', '₦6,450, paid'],
  ['Owner', 'Sees it all', 'from her phone'],
];

const ticket = ([who, what, hand], i) => `
  <li class="tk" style="--i:${i}">
    <span class="tk__no">014</span>
    <strong>${who}</strong>
    <span>${what}</span>
    <em class="hand">${hand}</em>
  </li>`;

const CLINICS = {
  harbour: { name: 'Harbour Clinic', cards: ['Ada Brown', 'Tobe Martins', 'Ngozi Cole'] },
  garden:  { name: 'Garden Clinic',  cards: ['Sam Okoro', 'Ruth Bassey', 'Femi Hart'] },
};

const door = `
  <svg viewBox="0 0 640 780" aria-hidden="true">
    <defs><linearGradient id="af-light" x1="0" x2="1"><stop offset="0" stop-color="#fff6c9"/><stop offset="1" stop-color="#ffe489"/></linearGradient></defs>
    <path d="M60 780V40h440v740z" fill="#0c3529"/>
    <path d="M92 780V72h376v708z" fill="url(#af-light)"/>
    <g class="inside"><path d="M150 780V420h210v360z" fill="#e2b956"/><path d="M150 420h210v14H150z" fill="#c89c3a"/>${[470, 560, 650].map(y => `<path d="M168 ${y}h174v70H168z" fill="#d3a644"/><path d="M230 ${y + 22}h50v9h-50z" fill="#8f6c1f"/>`).join('')}</g>
    <g class="leaf"><path d="M468 72L250 128v612l218 40z" fill="#f3f7f4"/><path d="M468 72L250 128v612l218 40z" fill="none" stroke="#c4d3cb" stroke-width="4"/><path d="M440 118l-162 40v216l162-14zM440 402l-162 10v288l162 30z" fill="#e2ebe6"/><circle cx="272" cy="440" r="13" fill="#c49a34"/>
      <g transform="matrix(.97 -.2 0 1 284 216)"><rect width="150" height="96" fill="#c7261b"/><text x="75" y="43" class="form" font-size="34" font-weight="800" fill="#fff" text-anchor="middle">Admin</text><text x="75" y="78" class="form" font-size="34" font-weight="800" fill="#fff" text-anchor="middle">only</text></g></g>
    <path d="M92 780L-60 900h700L468 780z" fill="#fff6c9" opacity=".25"/>
  </svg>`;

// ── The story ───────────────────────────────────────────────────────────────

export const slides = [
  {
    id: 'cover', ink: INK,
    html: `
      <div class="art af-pile">${pile(21)}</div>
      <div class="copy">
        <h1>AfriChart</h1>
        <p>How a small test turned into the system a clinic runs on.</p>
      </div>`,
  },
  {
    id: 'folder', ink: '#fff',
    html: `
      <div class="art af-folder">${openFolder}</div>
      <div class="copy">
        <h2>At a lot of clinics here, you are a folder.</h2>
        <p>If the folder goes missing, so does your history. Visits slip through without a bill. And the owner has to be in the building to know how the day went.</p>
      </div>`,
  },
  {
    id: 'visit', ink: '#fff',
    html: `
      <ol class="art af-strip">${VISIT.map(ticket).join('')}</ol>
      <div class="copy">
        <h2>They asked for one piece. I followed the patient.</h2>
        <p>The test was a single small sprint. But a visit doesn't stop at the front desk, so I kept going until the patient went home and the owner could see it happened.</p>
      </div>`,
  },
  {
    id: 'app', ink: INK,
    html: `
      <div class="art af-counter" aria-hidden="true"></div>
      <figure class="art af-laptop"><video data-desktop muted loop playsinline preload="none" poster="${IMG}/africhart-app.webp" aria-label="A visit in AfriChart, from check-in to invoice, on a laptop"><source src="/assets/video/africhart-desktop.mp4" type="video/mp4"></video></figure>
      <figure class="art af-phone"><video data-phone muted loop playsinline preload="none" poster="${IMG}/africhart-app-phone.webp" aria-label="The clinic dashboard on a phone"><source src="/assets/video/africhart-phone.mp4" type="video/mp4"></video></figure>
      <div class="copy"><h2>Same visit. The folder stays empty.</h2><p>The real app, with made-up patients.</p></div>`,
  },
  {
    id: 'cabinets', ink: '#fff', wait: true,
    html: `
      <div class="copy">
        <h2>"Can other clinics use it too?"</h2>
        <p>Medical records, though. One clinic should never see another clinic's patients. So every clinic gets its own cabinet: its own database, at its own address. Open one and search.</p>
      </div>
      <div class="art af-room" data-interactive>
        <div class="cab-row" role="group" aria-label="Choose a clinic">
          ${Object.entries(CLINICS).map(([k, c], i) => `
            <button type="button" class="cab" data-clinic="${k}" aria-pressed="${i === 0}">
              <span class="cab__drawer cab__drawer--main"><b>${c.name}</b><i></i></span>
              <span class="cab__drawer"><i></i></span>
              <span class="cab__drawer"><i></i></span>
            </button>`).join('')}
        </div>
        <div class="index">
          <label for="af-q">Find a patient</label>
          <input id="af-q" type="text" class="hand" placeholder="try Sam Okoro" autocomplete="off">
          <ul class="hand" data-out aria-live="polite"></ul>
        </div>
      </div>`,
    init(el) {
      const q = el.querySelector('input'), out = el.querySelector('[data-out]');
      const tabs = [...el.querySelectorAll('[data-clinic]')];
      let now = 'harbour';
      const draw = () => {
        const term = q.value.trim().toLowerCase();
        const hits = CLINICS[now].cards.filter(c => c.toLowerCase().includes(term));
        out.replaceChildren(...(hits.length ? hits : [`Nobody by that name at ${CLINICS[now].name}`]).map(t => {
          const li = document.createElement('li'); li.textContent = t; if (!hits.length) li.className = 'none'; return li;
        }));
      };
      tabs.forEach(b => b.addEventListener('click', () => {
        now = b.dataset.clinic; tabs.forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw();
      }));
      q.addEventListener('input', draw);
      draw();
    },
  },
  {
    id: 'naked', ink: INK,
    html: `
      <div class="art af-pair">
        <figure><div class="af-win"><i></i><img src="${IMG}/africhart-styled.webp" alt="The patient queue as designed: a clean table of five patients" loading="lazy"></div><figcaption class="hand">what I built</figcaption></figure>
        <figure><div class="af-win"><i></i><img src="${IMG}/africhart-naked.webp" alt="The same page with no styling: huge icons, blue links and grey buttons on white" loading="lazy"></div><figcaption class="hand">what loaded</figcaption></figure>
        <ul class="af-ticks" aria-label="What the server reported">${['Dashboard', 'Queue', 'Patients', 'Invoices'].map((t, i) => `<li style="--i:${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4"/></svg>${t}: OK</li>`).join('')}</ul>
      </div>
      <div class="copy">
        <h2>The server said everything was fine.</h2>
        <p>For a full day, every page loaded with no design and no working buttons, and every page still reported OK. So nothing alerted me. I found it by opening a browser. Now a release isn't finished until a real browser has looked at it.</p>
      </div>`,
  },
  {
    id: 'door', ink: '#fff',
    html: `
      <div class="art af-door">${door}</div>
      <div class="copy">
        <h2>The sign said admin only. The door was open.</h2>
        <p>One settings page had a comment in the code saying admins only, and nothing enforcing it. I signed in as a nurse, clicked, and walked right in. It lasted an hour and 32 minutes and never reached the live system.</p>
      </div>`,
  },
  {
    id: 'stamp', ink: INK,
    html: `
      <div class="art af-report">
        <strong>Clinic setup, cancelled halfway</strong>
        <ul class="hand"><li>1 stray record</li><li>1 database, 20 tables</li><li>1 web address, stuck</li></ul>
        <span class="af-stamp">Nothing<br>to undo</span>
      </div>
      <div class="copy">
        <h2>I broke it on purpose, and it lied to my face.</h2>
        <p>I made a new clinic's setup fail in the middle, to see if it would clean up. It said there was nothing to undo. Then I went into the server and looked.</p>
      </div>`,
  },
  {
    id: 'end', ink: INK,
    html: `
      <div class="art af-pile af-pile--gone">${pile(21)}</div>
      <div class="art af-desk">${pile(1)}</div>
      <div class="copy">
        <h2>The dangerous bugs all told me everything was fine.</h2>
        <p>So now I go and look. It's live, and you can look too.</p>
        {{links}}
        <p class="st-built">Laravel, MySQL, Tailwind, Alpine.js, and a separate database for every clinic.</p>
      </div>`,
  },
];
