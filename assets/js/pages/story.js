/**
 * story.js: Plays a case study as a full-screen story.
 *
 * Each story is its own file in /stories with its own world: drawings, type and
 * colours. This file only turns the pages: progress bars, timing, taps, keys,
 * hold to pause, and "Read as a page".
 *
 * A story exports { css, cta?, slides: [{ id, ink, html, wait?, init? }] }
 *   ink   colour of the controls while that slide is showing
 *   wait  true when there is something to play with, so the slide never moves on
 *   init  (slideElement) => void, runs once
 */

import { SHOWCASE } from '../data/projects.js';

const FILES = {
  'africhart-emr':     () => import('../stories/africhart.js'),
  'fintech-platform':  () => import('../stories/fintech.js'),
  'csc-fyb':           () => import('../stories/cscfyb.js'),
  'opscenter':         () => import('../stories/opscenter.js'),
  'webstarter-cli':    () => import('../stories/starter.js'),
  'id-card-generator': () => import('../stories/idcard.js'),
};

let story = null;

/** Typographic quotes in the text between tags, so stories can be typed plainly. */
const curly = html => html.replace(/>[^<]+/g, t => t
  .replace(/(^>|[\s(])"/g, '$1\u201c').replace(/"/g, '\u201d').replace(/'/g, '\u2019'));

/** White or black, whichever reads on top of this colour. */
const onTop = hex => {
  const n = hex.length === 4 ? hex.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3') : hex;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(n.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 140 ? '#000' : '#fff';
};

export const hasStory = slug => slug in FILES;

const sheets = () => [...document.querySelectorAll('link[href*="/assets/css/stories/"]')];

/**
 * Fetch the story and its stylesheet before anything is drawn. The stories share
 * class names, so only one of their stylesheets may be on the page at a time.
 */
export async function load(slug) {
  story = await FILES[slug]();
  const version = document.querySelector('link[href*="bundle.css"]')?.href.split('?')[1] || '';
  const href = `/assets/css/stories/${story.css}.css?${version}`;
  sheets().forEach(link => { if (link.getAttribute('href') !== href) link.remove(); });
  if (sheets().length) return;
  await new Promise(done => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: done, onerror: done });
    document.head.append(link);
  });
}

/** Shared last-slide buttons, so every story ends the same way. */
const endLinks = next => `
  <div class="st-links" data-interactive>
    ${story.cta ? `<a class="st-btn" href="${story.cta.href}" target="_blank" rel="noopener">${story.cta.label}</a>` : ''}
    <a class="st-btn st-btn--line" href="/projects/${next.slug}">Next: ${next.name}</a>
  </div>`;

export function render(slug) {
  const index = SHOWCASE.findIndex(p => p.slug === slug);
  const project = SHOWCASE[index];
  const next = SHOWCASE[(index + 1) % SHOWCASE.length];
  const { slides, css } = story;

  return `
    <article class="story story--${css}" aria-label="${project.name}, a case study">
      <div class="st-bars" aria-hidden="true">${slides.map(() => '<span><i></i></span>').join('')}</div>
      <div class="st-chrome">
        <a href="/projects" class="st-ctl" aria-label="Close and go to all projects"><i class="ph ph-x" aria-hidden="true"></i></a>
        <span class="st-name">${project.name}</span>
        <button type="button" class="st-ctl st-ctl--text" data-mode>Read as a page</button>
        <button type="button" class="st-ctl" data-pause aria-label="Pause"><i class="ph ph-pause" aria-hidden="true"></i></button>
      </div>
      <div class="st-slides">
        ${slides.map((s, i) => `
          <section class="sl sl--${s.id}" data-slide="${i}" ${s.wait ? 'data-wait' : ''} style="--ink:${s.ink};--on-ink:${onTop(s.ink)}" aria-label="${i + 1} of ${slides.length}">
            ${curly(s.html).replace('{{links}}', endLinks(next))}
          </section>`).join('')}
      </div>
      <button type="button" class="st-nav st-nav--prev" data-prev aria-label="Previous slide"><i class="ph ph-arrow-left" aria-hidden="true"></i></button>
      <button type="button" class="st-nav st-nav--next" data-next aria-label="Next slide"><i class="ph ph-arrow-right" aria-hidden="true"></i></button>
    </article>`;
}

export function init(slug) {
  const root = document.querySelector('.story');
  if (!root) return;
  document.title = `${SHOWCASE.find(p => p.slug === slug).name} | Michael Mgbah`;

  const slides  = [...root.querySelectorAll('.sl')];
  const bars    = [...root.querySelectorAll('.st-bars i')];
  const pauseBt = root.querySelector('[data-pause]');
  const modeBt  = root.querySelector('[data-mode]');
  const still   = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ends    = new AbortController();
  const on      = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ends.signal });

  let at = -1, elapsed = 0, last = 0, raf = 0;
  let paused = still, held = false, page = false;

  document.body.classList.add('in-story');
  story.slides.forEach((s, i) => s.init?.(slides[i], { still, signal: ends.signal }));

  // Long enough to read: about 3.2 words a second, never under 5s. A slide with
  // a recording stays for the whole recording.
  const words = slides.map(el => (el.querySelector('.copy') || el).innerText.trim().split(/\s+/).length);
  // Some slides carry one recording for phones and one for desktops.
  const clips = el => [...el.querySelectorAll('video')].filter(v => getComputedStyle(v.parentElement).display !== 'none');
  const time = i => {
    const v = clips(slides[i])[0];
    return Math.max(5000, words[i] * 310 + 2200, v?.duration ? v.duration * 1000 : 0);
  };

  const play = (el, yes) => (yes ? clips(el) : el.querySelectorAll('video')).forEach(v => {
    if (yes && !still) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
  });

  function show(i) {
    if (i < 0 || i >= slides.length || i === at) return;
    const before = slides[at];
    root.dataset.dir = i > at ? 'next' : 'prev';
    at = i; elapsed = 0;
    slides.forEach((s, k) => {
      s.classList.toggle('is-on', k === i);
      s.classList.toggle('was-on', s === before);
      s.inert = !page && k !== i;
      play(s, k === i);
    });
    slides[i].dispatchEvent(new CustomEvent('slide:show'));
    if (slides[i + 1]) clips(slides[i + 1]).forEach(v => { v.preload = 'auto'; });
    bars.forEach((b, k) => { b.style.transform = `scaleX(${k < i ? 1 : 0})`; });
    ['--ink', '--on-ink'].forEach(v => root.style.setProperty(v, slides[i].style.getPropertyValue(v)));
    root.querySelector('[data-prev]').disabled = i === 0;
    root.querySelector('[data-next]').disabled = i === slides.length - 1;
  }

  function tick(t) {
    const dt = Math.min(500, t - last); last = t;
    if (!paused && !held && !page) {
      if ('wait' in slides[at].dataset) bars[at].style.transform = 'scaleX(1)';
      else {
        elapsed += dt;
        const k = Math.min(1, elapsed / time(at));
        bars[at].style.transform = `scaleX(${k})`;
        if (k === 1) show(at + 1);
      }
    }
    raf = requestAnimationFrame(tick);
  }

  function setPaused(v) {
    paused = v;
    pauseBt.setAttribute('aria-label', v ? 'Play' : 'Pause');
    pauseBt.firstElementChild.className = `ph ph-${v ? 'play' : 'pause'}`;
  }

  on(root.querySelector('[data-next]'), 'click', () => show(at + 1));
  on(root.querySelector('[data-prev]'), 'click', () => show(at - 1));
  on(pauseBt, 'click', () => setPaused(!paused));

  // In page mode each slide wakes up as it scrolls into view.
  const seen = new IntersectionObserver(list => {
    if (!page) return;
    list.forEach(({ target, isIntersecting }) => {
      if (isIntersecting && !target.classList.contains('is-on')) {
        target.classList.add('is-on');
        target.dispatchEvent(new CustomEvent('slide:show'));
      }
      play(target, isIntersecting);
    });
  }, { threshold: 0.35 });
  slides.forEach(s => seen.observe(s));

  on(modeBt, 'click', () => {
    page = !page;
    root.classList.toggle('is-page', page);
    document.body.classList.toggle('in-story--page', page);
    modeBt.textContent = page ? 'Play as a story' : 'Read as a page';
    if (page) { slides.forEach(s => { s.inert = false; }); slides[at].scrollIntoView(); }
    else { const back = at; at = -1; window.scrollTo(0, 0); show(back); }
  });

  // Tap zones, and hold to pause.
  const stage = root.querySelector('.st-slides');
  let downAt = 0;
  on(stage, 'pointerdown', e => { if (!e.target.closest('[data-interactive]')) { held = true; downAt = performance.now(); } });
  on(window, 'pointerup', () => { held = false; });
  on(window, 'pointercancel', () => { held = false; });
  on(stage, 'click', e => {
    if (page || e.target.closest('[data-interactive], a, button')) return;
    if (performance.now() - downAt > 350 || getSelection()?.toString()) return;
    show(e.clientX < innerWidth * 0.3 ? at - 1 : at + 1);
  });

  on(document, 'keydown', e => {
    if (page || e.target.matches('input, textarea')) return;
    if (e.key === 'ArrowRight') show(at + 1);
    else if (e.key === 'ArrowLeft') show(at - 1);
    else if (e.key === ' ' && !e.target.closest('button, a')) { e.preventDefault(); setPaused(!paused); }
    else if (e.key === 'Escape') root.querySelector('.st-chrome a').click();
  });

  on(window, 'routechange', () => {
    cancelAnimationFrame(raf);
    seen.disconnect();
    ends.abort();
    document.body.classList.remove('in-story', 'in-story--page');
    if (!document.querySelector('.story')) sheets().forEach(link => link.remove());
  });

  setPaused(paused);
  show(0);
  last = performance.now();
  raf = requestAnimationFrame(tick);
}
