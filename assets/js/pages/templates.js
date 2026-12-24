/**
 * templates.js: Templates page
 * Type a business name and it appears inside a real template, live. Then all of
 * them as a gallery, what can sit behind the page, and the call.
 */

import { TEMPLATES_DATA } from '../data/templates.js';
import { rename, askFor, savedName, saveName, slugify } from '../utils/rename.js';

const TRY = TEMPLATES_DATA.filter(t => t.brand);
const SCREENS = { laptop: [1280, 800], phone: [390, 780] };

const BEHIND = [
  ['Bookings', 'People pick a time that\'s actually free and get a confirmation straight away.'],
  ['Reminders', 'WhatsApp, SMS or email goes out by itself, so fewer people forget to show up.'],
  ['Payments', 'Paystack or Flutterwave, in full or in parts, with an invoice every time.'],
  ['A dashboard', 'Your team opens one screen and sees what today looks like.'],
  ['Follow-ups', 'Everybody who asked gets an answer, including the one who wrote at midnight.'],
];

const arrow = '<i class="ph ph-arrow-right" aria-hidden="true"></i>';

const tile = t => `
  <a class="tile" href="/templates/${t.slug}" style="--p:${t.paper};--i:${t.ink};--at:${t.phoneAt || 'top'}">
    <span class="tile__text">
      <b>${t.kind}</b>
      <span>${t.description}</span>
      <em>Open it ${arrow}</em>
    </span>
    <span class="tile__screens">
      <img src="${t.desk}" alt="The ${t.kind.toLowerCase()} template on a laptop" width="1200" height="750" loading="lazy">
      <img src="${t.phone}" alt="The ${t.kind.toLowerCase()} template on a phone" width="400" height="800" loading="lazy">
    </span>
  </a>`;

export function render() {
  return `
    <article class="tpls" aria-label="Templates">
      <header class="sv-head tpl-head container">
        <h1 class="sv-title">Put your name on&nbsp;it.</h1>
        <p class="sv-lead">I&rsquo;ve already built these. Type your business name and see what yours would look like.</p>
        <form class="biz" data-biz>
          <label class="biz__label" for="biz-name">Your business name</label>
          <input class="biz__input" id="biz-name" type="text" maxlength="32" placeholder="Type it here" autocomplete="organization" spellcheck="false" enterkeyhint="done">
        </form>
      </header>

      <section class="try" data-try aria-label="Try your name on a template">
        <div class="try__bar">
          <div class="try__kinds" role="group" aria-label="Kind of business">
            ${TRY.map((t, i) => `<button type="button" data-kind="${i}" aria-pressed="${i === 0}">${t.kind}</button>`).join('')}
          </div>
          <div class="try__device" role="group" aria-label="Screen size">
            <button type="button" data-device="laptop">Laptop</button>
            <button type="button" data-device="phone">Phone</button>
          </div>
        </div>

        <div class="dev" data-dev>
          <p class="dev__address" data-address></p>
          <a class="dev__screen" data-screen>
            <img data-poster alt="" width="1200" height="750">
            <iframe data-frame title="Live preview of the template" tabindex="-1" inert></iframe>
          </a>
        </div>

        <div class="try__foot">
          <p data-line></p>
          <div>
            <a class="ch-link" data-open>Open it full size</a>
            <a class="ch-link ch-link--line" data-ask>I want this one</a>
          </div>
        </div>
        <p class="try__note">These businesses are made up, and so are the reviews and numbers on their pages.</p>
      </section>

      <section class="tiles-wrap container">
        <h2 class="tiles-title">All of them</h2>
        <div class="tiles">${TEMPLATES_DATA.map(tile).join('')}</div>
      </section>

      <section class="behind">
        <div class="behind__in">
          <h2 class="ch-title">Then what?</h2>
          <p class="ch-lead">The page gets people to your door. After that, somebody has to book them, remind them, take the money and keep the record. I build that part too.</p>
          <dl class="parts">
            ${BEHIND.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}
            <div class="parts__link"><a class="ch-link" href="/services">See how I build it ${arrow}</a></div>
          </dl>
        </div>
      </section>

      <section class="sv-end container">
        <h2 class="sv-title">Want yours?</h2>
        <button class="btn btn-primary" data-cal-namespace="30min" data-cal-link="mgbah/30min" data-cal-config='{"theme":"dark"}'>Book a call</button>
      </section>
    </article>`;
}

export function init() {
  const root = document.querySelector('[data-try]');
  const input = document.getElementById('biz-name');
  if (!root || !input) return;
  const $ = s => root.querySelector(s);
  const frame = $('[data-frame]');
  const screen = $('[data-screen]');
  const device = $('[data-dev]');

  let tpl = TRY[0];
  let mode = window.innerWidth < 700 ? 'phone' : 'laptop';
  let pending = null;
  input.value = savedName();

  /** The template renders at a real screen size and is scaled to fit the box. */
  function layout() {
    const [w, h] = SCREENS[mode];
    const scale = screen.clientWidth / w;
    frame.style.width = `${w}px`;
    frame.style.height = `${h}px`;
    frame.style.transform = `scale(${scale})`;
    screen.style.height = `${h * scale}px`;
  }

  function put() {
    const name = input.value;
    rename(frame.contentDocument, tpl.brand, name);
    $('[data-address]').textContent = `${slugify(name) || 'yourname'}.com`;
    $('[data-ask]').href = askFor(tpl, name);
    const outside = $('[data-ask]').href.startsWith('https://wa.me');
    if (outside) { $('[data-ask]').target = '_blank'; $('[data-ask]').rel = 'noopener'; }
  }

  function choose(next) {
    tpl = next;
    root.style.setProperty('--p', tpl.paper);
    root.style.setProperty('--i', tpl.ink);
    root.querySelectorAll('[data-kind]').forEach((b, i) => b.setAttribute('aria-pressed', String(TRY[i] === tpl)));
    $('[data-line]').textContent = tpl.description;
    $('[data-open]').href = screen.href = `/templates/${tpl.slug}`;
    screen.setAttribute('aria-label', `Open the ${tpl.kind.toLowerCase()} template full size`);
    $('[data-poster]').src = mode === 'phone' ? tpl.phone : tpl.desk;
    root.classList.add('is-loading');
    // replace() keeps the previews out of the Back button's history
    frame.contentWindow.location.replace(`/templates/${tpl.slug}/preview`);
    put();
  }

  function setMode(next) {
    mode = next;
    device.classList.toggle('dev--phone', mode === 'phone');
    root.querySelectorAll('[data-device]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.device === mode)));
    $('[data-poster]').src = mode === 'phone' ? tpl.phone : tpl.desk;
    layout();
    // let the template settle into its new width before measuring the name
    requestAnimationFrame(() => requestAnimationFrame(put));
  }

  frame.addEventListener('load', () => {
    if (!frame.contentWindow.location.pathname.startsWith('/templates/')) return;
    put();
    frame.contentDocument.fonts?.ready.then(put);
    root.classList.remove('is-loading');
  });

  input.addEventListener('input', () => {
    saveName(input.value);
    clearTimeout(pending);
    pending = setTimeout(put, 60);
  });
  document.querySelector('[data-biz]').addEventListener('submit', e => {
    e.preventDefault();
    input.blur();
    root.scrollIntoView({ behavior: 'smooth' });
  });
  root.querySelectorAll('[data-kind]').forEach((b, i) => b.addEventListener('click', () => choose(TRY[i])));
  root.querySelectorAll('[data-device]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.device)));

  const observer = new ResizeObserver(layout);
  observer.observe(device);
  window.addEventListener('routechange', () => { observer.disconnect(); clearTimeout(pending); }, { once: true });

  setMode(mode);
  choose(tpl);

  if (typeof Cal !== 'undefined' && Cal.ns?.['30min']) {
    Cal.ns['30min']('ui', { theme: 'dark', hideEventTypeDetails: false, layout: 'month_view' });
  }
}
