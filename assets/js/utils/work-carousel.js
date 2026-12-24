/**
 * work-carousel.js: Peek-through carousel with autoplay + dot progress.
 *
 * Extracted from home.js so both the home Selected Work carousel and the
 * about-page Companies carousel can consume the same behaviour. Each
 * carousel is set up in its own closure so multiple instances coexist
 * with independent state (physical index, timers, translation).
 *
 * Markup contract per carousel:
 *   <div class="work-carousel" role="region" tabindex="0">
 *     <div class="work-carousel__viewport">
 *       <div class="work-carousel__track">
 *         <article class="work-carousel__slide">...</article> ×N
 *       </div>
 *     </div>
 *     <div class="work-carousel__container">
 *       <div class="work-carousel__controls">
 *         <div class="work-carousel__dots"> <button class="work-carousel__dot">... × N </div>
 *         <div class="work-carousel__arrows">
 *           <button class="work-carousel__arrow work-carousel__playpause"> ... </button>
 *           <button class="work-carousel__arrow" data-dir="prev"> ... </button>
 *           <button class="work-carousel__arrow" data-dir="next"> ... </button>
 *         </div>
 *       </div>
 *     </div>
 *   </div>
 *
 * See components.css .work-carousel* rules for the visual system.
 */

/** Initialise every .work-carousel on the page. Safe to call more than once
 *  per route; carousels already wired are skipped via a data-flag. */
export function initAllWorkCarousels() {
  document.querySelectorAll('.work-carousel').forEach((carousel) => {
    if (carousel.dataset.wcInit === '1') return;
    carousel.dataset.wcInit = '1';
    setupWorkCarousel(carousel);
  });
}

function setupWorkCarousel(carousel) {
  const track = carousel.querySelector('.work-carousel__track');
  const dots  = Array.from(carousel.querySelectorAll('.work-carousel__dot'));
  const prev  = carousel.querySelector('.work-carousel__arrow[data-dir="prev"]');
  const next  = carousel.querySelector('.work-carousel__arrow[data-dir="next"]');
  const play  = carousel.querySelector('.work-carousel__playpause');

  const realSlides = Array.from(carousel.querySelectorAll('.work-carousel__slide'));
  if (!track || realSlides.length < 2) return;

  const N       = realSlides.length;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DWELL   = 5500;
  const XITION  = 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)';

  // Clone edges for seamless loop.
  const leftClone  = realSlides[N - 1].cloneNode(true);
  const rightClone = realSlides[0].cloneNode(true);
  [leftClone, rightClone].forEach((el) => {
    el.classList.add('is-clone');
    el.setAttribute('aria-hidden', 'true');
    const link = el.querySelector('a');
    if (link) link.setAttribute('tabindex', '-1');
  });
  track.insertBefore(leftClone, realSlides[0]);
  track.appendChild(rightClone);

  const trackSlides = Array.from(track.querySelectorAll('.work-carousel__slide'));
  const viewport    = carousel.querySelector('.work-carousel__viewport');

  let logical  = 0;
  let physical = 1;
  let hoverPaused = false;
  let manual   = false;
  let timerId  = null;
  let rafId    = null;
  let startTs  = 0;
  let pausedAt = 0;
  let currentTx = 0;
  let busy     = false;

  function isPaused() { return hoverPaused || manual || reduced; }

  function translate(p, animate = true) {
    const target = trackSlides[p];
    if (!target || !viewport) return;

    const vpRect  = viewport.getBoundingClientRect();
    const tgtRect = target.getBoundingClientRect();

    const targetCenter  = tgtRect.left + tgtRect.width / 2;
    const desiredCenter = vpRect.left + vpRect.width / 2;
    const delta = targetCenter - desiredCenter;

    currentTx += delta;
    track.style.transition = animate ? XITION : 'none';
    track.style.transform  = `translate3d(${-currentTx}px, 0, 0)`;
  }

  function markActive() {
    trackSlides.forEach((s, i) => s.classList.toggle('is-active', i === physical));
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === logical);
      d.style.setProperty('--fill', '0');
    });
  }

  function stopFill() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function startFill(fromElapsed = 0) {
    stopFill();
    if (isPaused()) return;
    startTs = performance.now() - fromElapsed;
    const dot = dots[logical];
    function step(ts) {
      const elapsed = ts - startTs;
      const fill = Math.min(1, elapsed / DWELL);
      dot?.style.setProperty('--fill', String(fill));
      if (fill >= 1) { rafId = null; return; }
      rafId = requestAnimationFrame(step);
    }
    rafId = requestAnimationFrame(step);
  }

  function schedule() {
    clearTimeout(timerId);
    if (isPaused()) return;
    const remaining = Math.max(0, DWELL - pausedAt);
    timerId = setTimeout(() => {
      pausedAt = 0;
      advance(1);
    }, remaining);
    startFill(pausedAt);
  }

  function jumpTo(newLogical) {
    if (busy) return;
    clearTimeout(timerId);
    stopFill();
    pausedAt = 0;
    logical  = ((newLogical % N) + N) % N;
    physical = logical + 1;
    translate(physical, true);
    markActive();
    schedule();
  }

  function advance(dir) {
    if (busy) return;
    clearTimeout(timerId);
    stopFill();
    pausedAt = 0;

    const nextPhysical = physical + dir;

    if (nextPhysical === trackSlides.length - 1) {
      busy     = true;
      physical = nextPhysical;
      logical  = 0;
      translate(physical, true);
      markActive();
      const onEnd = () => {
        track.removeEventListener('transitionend', onEnd);
        physical = 1;
        translate(physical, false);
        markActive();
        requestAnimationFrame(() => { busy = false; schedule(); });
      };
      track.addEventListener('transitionend', onEnd, { once: true });
      return;
    }

    if (nextPhysical === 0) {
      busy     = true;
      physical = 0;
      logical  = N - 1;
      translate(physical, true);
      markActive();
      const onEnd = () => {
        track.removeEventListener('transitionend', onEnd);
        physical = N;
        translate(physical, false);
        markActive();
        requestAnimationFrame(() => { busy = false; schedule(); });
      };
      track.addEventListener('transitionend', onEnd, { once: true });
      return;
    }

    physical = nextPhysical;
    logical  = physical - 1;
    translate(physical, true);
    markActive();
    schedule();
  }

  function setManual(m) {
    manual = m;
    if (!play) return;
    play.setAttribute('aria-pressed', String(m));
    play.setAttribute('aria-label', m ? 'Resume autoplay' : 'Pause autoplay');
    play.classList.toggle('is-paused', m);
    if (m) {
      clearTimeout(timerId);
      stopFill();
      pausedAt = 0;
    } else {
      schedule();
    }
  }

  prev?.addEventListener('click', () => advance(-1));
  next?.addEventListener('click', () => advance(1));
  play?.addEventListener('click', () => setManual(!manual));

  dots.forEach((d, i) => {
    d.addEventListener('click', () => {
      if (i === logical || busy) return;
      jumpTo(i);
    });
  });

  trackSlides.forEach((s, p) => {
    s.addEventListener('click', (e) => {
      if (p === physical || busy) return;
      e.preventDefault();
      if (p === physical - 1 || p === 0)                            advance(-1);
      else if (p === physical + 1 || p === trackSlides.length - 1)  advance(1);
      else                                                          jumpTo(p - 1);
    });
  });

  carousel.addEventListener('mouseenter', () => {
    if (hoverPaused || reduced || manual) return;
    hoverPaused = true;
    pausedAt = performance.now() - startTs;
    clearTimeout(timerId);
    stopFill();
  });
  carousel.addEventListener('mouseleave', () => {
    if (!hoverPaused) return;
    hoverPaused = false;
    if (!manual) schedule();
  });

  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); advance(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); advance(1); }
    if (e.key === ' ')          { e.preventDefault(); setManual(!manual); }
  });

  let resizeRaf = null;
  window.addEventListener('resize', () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => translate(physical, false));
  });

  window.addEventListener('routechange', () => {
    clearTimeout(timerId);
    stopFill();
  }, { once: true });

  if (reduced && play) play.style.display = 'none';

  // Synchronous initial paint so first frame is centered correctly.
  translate(physical, false);
  markActive();
  schedule();

  const firstImg = trackSlides[physical]?.querySelector('img');
  if (firstImg && !firstImg.complete) {
    firstImg.addEventListener('load', () => translate(physical, false), { once: true });
  }
}
