/**
 * services.js: Services page
 * Websites and Platforms get a full chapter each (a picker of real pages, and a
 * panel that lets you attack a system). Brands and Video follow. The chapters
 * stack over each other as you scroll, then how long things take, then the call.
 */

import { breakItHTML, initBreakIt } from '../components/demos.js';

const W = '/assets/images/projects/work';
const S = '/assets/images/services';

/** What a visitor turns up wanting to know, by kind of business. */
const SITES = [
  { kind: 'Hotel',    want: 'The rooms, the price, and how to book one tonight.',         desk: `${S}/hotel.webp`,    phone: `${S}/hotel-phone.webp`,    href: '/templates/hotel-auralis', link: 'Open the hotel sample' },
  { kind: 'Property', want: 'What it costs, where it is, and if it\'s still available.',  desk: `${S}/property.webp`, phone: `${S}/property-phone.webp`, href: '/templates/real-estate',   link: 'Open the property sample' },
  { kind: 'School',   want: 'The fees, the results, and when admissions close.',          desk: `${S}/school.webp`,   phone: `${S}/school-phone.webp`,   href: '/templates/school',        link: 'Open the school sample' },
  { kind: 'Software', want: 'What it does, who it\'s for, and how to see it working.',    desk: `${W}/africhart.webp`, phone: `${W}/africhart-phone.webp`, href: 'https://africhartemr.com', link: 'Open AfriChart, which is live' },
];

const SITE_PARTS = [
  ['It opens fast', 'Small pictures and no code you don\'t need. Most people will open it on a phone, on mobile data.'],
  ['Google can read it', 'Titles, descriptions and previews done properly, so the link also looks right when somebody drops it in a WhatsApp group.'],
  ['Your email arrives', 'You get you@yourname.com, with the records behind it that help keep your mail out of spam.'],
  ['You can change it', 'Prices, photos, words. Your team updates them without calling me.'],
  ['Somebody\'s watching it', 'Domain, hosting, security certificate, backups. I set them up and I keep an eye on them after launch.'],
];

const BUILT = [
  ['Patient records, with a separate database for every clinic', 'AfriChart', '/projects/africhart-emr'],
  ['Wallets and transfers that add up to the last kobo', 'Kolanut', '/projects/fintech-platform'],
  ['A portal for a whole class, with a vote even I can\'t read', 'CSC FYB', '/projects/csc-fyb'],
  ['A control room that watches servers, sites and mail', 'opscenter', '/projects/opscenter'],
  ['ID cards you can check by scanning them', 'NIIT ID System', '/projects/id-card-generator'],
];

const TIMES = [
  { n: '1–2', unit: 'weeks', what: 'One feature, or one API' },
  { n: '4–8', unit: 'weeks', what: 'A full first version, live' },
];

const arrow = '<i class="ph ph-arrow-right" aria-hidden="true"></i>';

const websites = () => `
  <section class="ch ch--paper" id="websites">
    <div class="ch-in ch-in--rich">
      <div class="ch-text">
        <h2 class="ch-title">Websites</h2>
        <p class="ch-lead">Somebody hears about you and looks you up. Whatever loads next decides if they call.</p>
        <p class="ch-more">So I start with what they came to find out, put that first, and make the next step obvious. Then I write the code myself, which is how it stays quick.</p>
      </div>

      <div class="pick" data-pick>
        <div class="pick__tabs" role="group" aria-label="Kind of business">
          ${SITES.map((s, i) => `<button type="button" data-site="${i}" aria-pressed="${i === 0}">${s.kind}</button>`).join('')}
        </div>
        <div class="pick__screens">
          <img data-desk src="${SITES[0].desk}" alt="${SITES[0].kind} website on a laptop" width="1200" height="750" loading="lazy">
          <img data-phone src="${SITES[0].phone}" alt="${SITES[0].kind} website on a phone" width="400" height="800" loading="lazy">
        </div>
        <div class="pick__say" aria-live="polite">
          <p><span>They came to find out</span><b data-want>${SITES[0].want}</b></p>
          <a href="${SITES[0].href}" data-open>${SITES[0].link}</a>
        </div>
        <p class="pick__note">The hotel, property and school are samples I made. Those businesses aren&rsquo;t real.</p>
      </div>

      <dl class="parts">
        ${SITE_PARTS.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}
        <div class="parts__link"><a class="ch-link" href="/templates">See all the samples ${arrow}</a></div>
      </dl>
    </div>
  </section>`;

const platforms = () => `
  <section class="ch ch--blue" id="platforms">
    <div class="ch-in ch-in--rich">
      <div class="ch-text">
        <h2 class="ch-title">Platforms</h2>
        <p class="ch-lead">The software your business sits inside all day. Staff log in, customers log in, money moves, records pile up.</p>
        <p class="ch-more">Screens are the easy part. The job is what happens when two people press the same button, when somebody opens a page they shouldn&rsquo;t, or when the server dies on a Sunday. I ask those questions before I write any code, because fixing them later costs you more.</p>
      </div>

      ${breakItHTML()}

      <div class="built">
        <h3>Some projects I&rsquo;ve built</h3>
        ${BUILT.map(([what, name, href]) => `<a href="${href}"><span>${what}</span><b>${name} ${arrow}</b></a>`).join('')}
        <p>Laravel, React, PHP and MySQL most of the time, on servers I set up myself.</p>
      </div>
    </div>
  </section>`;

const CRAFT = [
  {
    tone: 'lime',
    title: 'Brands & flyers',
    text: 'Logos, whole identities, matchday posters, the flyer you need by tonight. I was doing this before I wrote any code, and I never stopped.',
    get: ['Your logo in every format you\'ll ever need', 'Colours and type, written down so anybody can follow them', 'Files ready for print and for social'],
    link: { href: '/projects', label: 'See the design work' },
    art: `<div class="ch-art ch-art--pair">
            <img src="${W}/design/superior-tote.webp" alt="Superior tote bag, a fitness brand identity" loading="lazy" width="900" height="900">
            <img src="${W}/design/finals.webp" alt="Finals! matchday poster" loading="lazy" width="900" height="1125">
          </div>`,
  },
  {
    tone: 'film',
    title: 'Video',
    text: 'Tutorials, promos, short cuts for social. I edited the whole video library for Creedlance and the launch videos for Zirostack.',
    get: ['Cut, captioned and colour graded', 'Motion text and logo reveals', 'One master, plus every size your socials ask for'],
    link: { href: '/designs/creedlance-videos', label: 'See the Creedlance work' },
    art: '',
  },
];

const craft = c => `
  <section class="ch ch--${c.tone}">
    <div class="ch-in">
      <div class="ch-text">
        <h2 class="ch-title">${c.title}</h2>
        <p class="ch-lead">${c.text}</p>
        <ul class="ch-get">${c.get.map(g => `<li>${g}</li>`).join('')}</ul>
        <a class="ch-link" href="${c.link.href}">${c.link.label} ${arrow}</a>
      </div>
      ${c.art}
    </div>
  </section>`;

export function render() {
  return `
    <article class="services" aria-label="Services">
      <header class="sv-head container">
        <h1 class="sv-title">Bring me the problem.</h1>
        <p class="sv-lead">I&rsquo;m a developer. I build websites and platforms, and I design them too, so they don&rsquo;t look like a developer designed them.</p>
        <div class="which">
          <a href="#websites" data-to="websites"><span>If people read it,</span><b>it&rsquo;s a website.</b></a>
          <a href="#platforms" data-to="platforms"><span>If people log in to it,</span><b>it&rsquo;s a platform.</b></a>
        </div>
      </header>

      <div class="chs" data-chs>${websites()}${platforms()}${CRAFT.map(craft).join('')}</div>

      <section class="sv-time container" aria-label="How long it takes">
        <h2 class="sv-h2">How long it takes</h2>
        <div class="sv-times">
          ${TIMES.map(t => `<p class="sv-t"><strong>${t.n}</strong><span>${t.unit}</span><em>${t.what}</em></p>`).join('')}
        </div>
        <p class="sv-how">We talk first, and I ask the uncomfortable questions early. Then I draw it before I build it. You watch it grow while I work, and I&rsquo;m still around after it ships.</p>
      </section>

      <section class="sv-end container">
        <h2 class="sv-title">What are we building in 2027?</h2>
        <button class="btn btn-primary" data-cal-namespace="30min" data-cal-link="mgbah/30min" data-cal-config='{"theme":"dark"}'>Book a call</button>
      </section>
    </article>`;
}

/**
 * Chapters pin while the next one slides over. A chapter taller than the window
 * pins by its bottom edge, so all of it can be read first.
 */
function initChapters() {
  const chapters = [...document.querySelectorAll('[data-chs] > .ch')];
  const pin = () => chapters.forEach(ch => ch.style.setProperty('--pin', `${Math.min(0, window.innerHeight - ch.offsetHeight)}px`));
  const observer = new ResizeObserver(pin);
  chapters.forEach(ch => observer.observe(ch));
  window.addEventListener('resize', pin);
  window.addEventListener('routechange', () => {
    observer.disconnect();
    window.removeEventListener('resize', pin);
  }, { once: true });

  // A pinned chapter reports where it is stuck, so work out its place from the ones before it.
  document.querySelectorAll('[data-to]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const index = chapters.findIndex(ch => ch.id === a.dataset.to);
    const overlap = 28;
    const top = chapters.slice(0, index).reduce((sum, ch) => sum + ch.offsetHeight - overlap, 0);
    const start = document.querySelector('[data-chs]').getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: start + top, behavior: 'smooth' });
  }));
}

function initPicker() {
  const el = document.querySelector('[data-pick]');
  if (!el) return;
  const $ = s => el.querySelector(s);
  const buttons = [...el.querySelectorAll('[data-site]')];
  const preload = s => [s.desk, s.phone].map(src => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); });

  buttons.forEach(b => {
    const site = SITES[Number(b.dataset.site)];
    b.addEventListener('pointerenter', () => preload(site), { once: true });
    b.addEventListener('click', async () => {
      buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      await Promise.all(preload(site));
      if (b.getAttribute('aria-pressed') !== 'true') return;
      $('[data-desk]').src = site.desk;
      $('[data-desk]').alt = `${site.kind} website on a laptop`;
      $('[data-phone]').src = site.phone;
      $('[data-phone]').alt = `${site.kind} website on a phone`;
      $('[data-want]').textContent = site.want;
      const open = $('[data-open]');
      open.href = site.href;
      open.textContent = site.link;
      if (site.href.startsWith('http')) { open.target = '_blank'; open.rel = 'noopener'; }
      else { open.removeAttribute('target'); open.removeAttribute('rel'); }
    });
  });
}

export function init() {
  initChapters();
  initPicker();
  initBreakIt();
  if (typeof Cal !== 'undefined' && Cal.ns?.['30min']) {
    Cal.ns['30min']('ui', { theme: 'dark', hideEventTypeDetails: false, layout: 'month_view' });
  }
}
