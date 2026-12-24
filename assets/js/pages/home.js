/**
 * home.js: Home page
 * Sections: Hero → Selected Work → About Strip → Lymora Block
 *           → Testimonials → FAQ → CTA Banner
 */

import { initParticles } from '../components/particles.js';
import { initParallax } from '../utils/parallax.js';
import { workDeck, initDeck } from '../components/work-deck.js';

const TESTIMONIALS = [
  {
    quote: 'From my very first interaction with Michael, it was clear he possesses a strong ability to think outside the box. He has handled several projects for Zirostack, consistently demonstrating professionalism, competence, and attention to detail. His ability to adapt, think critically, and improvise makes him a valuable asset. I confidently recommend Michael for any role requiring creativity, reliability, and execution excellence.',
    name: 'Tonye Williams',
    role: 'Entrepreneur &amp; CEO, Zirostack',
  },
  {
    quote: "I've known Michael since his earliest days at NIIT, and I had the privilege of watching him grow from a student into someone who came back to teach. When he joined us as an instructor, I was his supervisor, but honestly, he needed very little oversight. Sharp instincts, clean work, and a genuine love for the craft. We've collaborated on a few projects since, and every time, he shows up with more than you asked for.",
    name: 'Boss Kings',
    role: 'Full Stack Developer &amp; Instructor, NIIT',
  },
  {
    quote: "Our website was outdated and slow, and it didn't reflect who we are. Lymora completely restructured our digital presence, delivering a fast and intuitive website that's easier for our team to manage and for our users to experience. The difference was immediate, and it keeps getting better as we grow.",
    name: 'Precious Ogulu',
    role: 'Center Head, NIIT Port Harcourt',
  },
  {
    quote: "Michael brought serious architectural thinking to our ecommerce API. The integration was clean, the endpoints were well-documented, and he was always two steps ahead on edge cases. Working with him felt less like outsourcing and more like having a senior engineer on the team.",
    name: 'Sammy',
    role: 'Backend Engineer',
  },
  {
    quote: "Michael handled everything: logo, brand identity, flyers, mockups. He didn't just deliver assets; he delivered a visual language that actually feels like us. The cohesion across every touchpoint is exactly what we needed to show up credibly in the market.",
    name: 'CyberCyn',
    role: 'Tech Company',
  },
  {
    quote: "I needed a brand identity that could stand on its own and still scale. Michael came back with a logo system that worked at every size, a colour palette that felt intentional, and design files clean enough that any designer could pick up. Exactly the kind of quality that makes the difference between looking like a startup and looking like a company.",
    name: 'David Okonkwo',
    role: 'Founder, Brand &amp; Identity Project',
  },
];

const FAQS = [
  {
    q: 'What kind of projects do you take on?',
    a: 'Backend-heavy web apps, API integrations, database design, and full-stack builds for startups and small teams. PHP, JavaScript, MySQL, and Laravel are my primary stack.',
  },
  {
    q: 'How do I start working with you?',
    a: 'Book a 30-minute call. No agenda needed. We\'ll talk about what you\'re building and figure out if there\'s a fit.',
  },
  {
    q: 'What\'s your typical project timeline?',
    a: 'Single feature or API: 1–2 weeks. MVP: 4–8 weeks. Larger engagements are scoped on a call. I move fast but don\'t rush.',
  },
  {
    q: 'Are you available for full-time roles?',
    a: 'Yes. Remote full-time or part-time contracts. I work best with product-led teams: fintech, edtech, developer tooling.',
  },
  {
    q: 'Do you work with international clients?',
    a: 'Yes. Clients across West Africa and Europe. Async works fine, I\'m used to it.',
  },
  {
    q: 'What\'s your go-to tech stack?',
    a: 'PHP (native + Laravel), JavaScript (Node.js + vanilla), MySQL, PostgreSQL, REST APIs, Linux. I\'m pragmatic, the stack depends on the problem.',
  },
];

// ── Template helpers ────────────────────────────────────────────────────────

function testimonialCard({ quote, name, role }, index) {
  const num = `${index + 1}/${TESTIMONIALS.length}`;
  return `
    <div class="testimonial-card">
      <blockquote class="testimonial-card__quote">${quote}</blockquote>
      <div class="testimonial-card__footer">
        <div>
          <p class="testimonial-card__name">${name}</p>
          <p class="testimonial-card__role">${role}</p>
        </div>
        <span class="testimonial-card__num">${num}</span>
      </div>
    </div>
  `;
}

function faqItem({ q, a }, index) {
  return `
    <div class="faq-item" data-faq="${index}">
      <button class="faq-item__question" aria-expanded="false">
        <span>${q}</span>
        <span class="faq-item__icon" aria-hidden="true"><i class="ph ph-plus"></i></span>
      </button>
      <div class="faq-item__answer" role="region">
        <p>${a}</p>
      </div>
    </div>
  `;
}

/**
 * Splits a heading string into word-span elements for the stagger word-reveal animation.
 * Each word gets a <span class="hero__name--word"> with an inline animation-delay.
 */
function splitIntoWordSpans(text, baseDelay = 0.1, stagger = 0.08) {
  return text
    .trim()
    .split(' ')
    .map((word, i) => {
      const delay = (baseDelay + i * stagger).toFixed(2);
      return `<span class="hero__name--word" style="animation-delay:${delay}s">${word}</span>`;
    })
    .join(' ');
}

// ── Render ──────────────────────────────────────────────────────────────────

export function render() {
  return `
    <!-- ===== HERO ===== -->
    <section class="hero" id="hero" aria-label="Hero">
      <!-- Background image carousel: slides crossfade, parallax applied to wrapper -->
      <!-- Slides 2-4 have no background-image at mount; JS sets them lazily when first shown -->
      <div class="hero__bg" aria-hidden="true">
        <div class="hero__carousel-slide is-active" style="background-image:url('/assets/images/profile/bgimage.webp')"></div>
        <div class="hero__carousel-slide" data-bg="/assets/images/profile/carousel2.webp"></div>
        <div class="hero__carousel-slide" data-bg="/assets/images/profile/carousel3.webp"></div>
        <div class="hero__carousel-slide" data-bg="/assets/images/profile/carousel4.webp"></div>
      </div>
      <canvas id="hero-canvas" aria-hidden="true"></canvas>

      <div class="hero__content container">
        <h1 class="hero__name words-split">${splitIntoWordSpans('Michael Mgbah', 0.1, 0.12)}</h1>
        <p class="hero__tagline">Backend-leaning full stack developer and founder of Lymora. So far I've built clinic records, a banking platform, a system that predicts exam questions, and one that messages me when a server goes down.</p>
        <div class="hero__ctas">
          <a href="#work" class="btn btn-primary" data-scroll-to="work">See my work</a>
          <button
            class="btn btn-ghost"
            data-cal-namespace="30min"
            data-cal-link="mgbah/30min"
            data-cal-config='{"theme":"dark"}'
          >Book a call</button>
        </div>
      </div>
    </section>

    <!-- ===== SELECTED WORK ===== -->
    <section class="section" id="work" aria-label="Selected work">
      <div class="container">
        <h2 class="section-h2 fade-up">Selected work</h2>
        ${workDeck()}
      </div>
    </section>

    <!-- ===== ABOUT STRIP ===== -->
    <section class="about-strip" aria-label="About">
      <div class="container">
        <div class="about-strip__inner fade-up">
          <div class="about-strip__text-col">
            <p class="about-strip__text">
              <strong>The boy is a 20 year old backend-leaning full-stack developer, running Lymora.</strong>
              The rest? Graphics, video editing, anything the moment calls for. I&rsquo;ve figured most of it out along the way, and I&rsquo;m just trying to have fun with everything I touch.
              <strong>All credit to God.</strong>
            </p>
            <a href="/about" class="link-arrow">More about me &rarr;</a>
          </div>
          <div class="about-strip__image-col">
            <div class="about-strip__image-frame">
              <img src="/assets/images/profile/wayne.webp" alt="Michael Mgbah" loading="lazy" width="304" height="304">
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== LYMORA: second hero ===== -->
    <section class="lymora-feature" id="lymora-feature" aria-label="Lymora">
      <div class="lymora-feature__bg" aria-hidden="true">
        <img src="/assets/images/lymora/lymora.webp"
             alt=""
             loading="lazy"
             width="1600" height="900">
        <div class="lymora-feature__overlay"></div>
      </div>

      <!-- Bottom-left: description + CTA -->
      <div class="lymora-feature__content fade-up">
        <p class="lymora-feature__desc">
          Lecturers repeat themselves. Lymora reads the past papers, works out
          what keeps coming back, and tells students where to start. Across ten
          courses at RSU, about 85% of what came out in the exam was already in
          our material. One course came back at 45.2%. We posted that one too.
        </p>
        <a href="/lymora" class="btn btn-primary lymora-feature__cta">
          Learn about Lymora &rarr;
        </a>
      </div>

      <!-- Right side: stats stacked vertically, count up on scroll into view -->
      <div class="lymora-feature__stats" role="list">
        <div class="lymora-feature__stat" role="listitem" data-count="200" data-suffix="+">
          <span class="lymora-feature__stat-num">0+</span>
          <span class="lymora-feature__stat-label">Paying students</span>
        </div>
        <div class="lymora-feature__stat" role="listitem" data-count="650" data-prefix="&#8358;" data-suffix="k+">
          <span class="lymora-feature__stat-num">&#8358;0k+</span>
          <span class="lymora-feature__stat-label">Revenue</span>
        </div>
        <div class="lymora-feature__stat" role="listitem" data-count="9">
          <span class="lymora-feature__stat-num">0</span>
          <span class="lymora-feature__stat-label">Person team</span>
        </div>
      </div>
    </section>

    <!-- ===== TESTIMONIALS ===== -->
    <section class="section" id="testimonials" aria-label="Testimonials">
      <div class="container">
        <h2 class="section-h2 fade-up">
          What others say <span class="text-muted">about my work</span>
        </h2>
        <div class="testimonials-wrap fade-up">
          <div class="testimonials-track" id="testimonials-track">
            ${TESTIMONIALS.map((t, i) => testimonialCard(t, i)).join('')}
          </div>
          <div class="testimonials-nav">
            <button class="testimonials-btn" id="testimonials-prev" aria-label="Previous testimonial">
              <i class="ph ph-arrow-left"></i>
            </button>
            <button class="testimonials-btn" id="testimonials-next" aria-label="Next testimonial">
              <i class="ph ph-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== FAQ ===== -->
    <section class="section" id="faq" aria-label="FAQ">
      <div class="container">
        <h2 class="section-h2 fade-up">
          Your questions, <span class="text-muted">answered.</span>
        </h2>
        <div class="faq-grid fade-up">
          <div class="faq-col">
            ${FAQS.slice(0, 3).map((item, i) => faqItem(item, i)).join('')}
          </div>
          <div class="faq-col">
            ${FAQS.slice(3).map((item, i) => faqItem(item, i + 3)).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- ===== CTA BANNER ===== -->
    <section class="cta-banner-section" aria-label="Call to action">
      <div class="container">
        <div class="cta-banner fade-up">
          <div class="cta-banner__content">
            <h2 class="cta-banner__heading">Let&rsquo;s build<br>something.</h2>
            <p class="cta-banner__sub">Five years building. Book 30 minutes, no agenda.</p>
            <button
              class="btn btn-primary"
              data-cal-namespace="30min"
              data-cal-link="mgbah/30min"
              data-cal-config='{"theme":"dark"}'
              aria-label="Book a 30-minute call with Michael"
            >Book a Call</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

// ── Init ────────────────────────────────────────────────────────────────────

export function init() {
  // In-page scroll (the router ignores # links; this keeps the URL clean)
  document.querySelector('[data-scroll-to]')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById(e.currentTarget.dataset.scrollTo)?.scrollIntoView({ behavior: 'smooth' });
  });

  // Particles + Parallax
  initParticles();
  initParallax();

  // ── Hero background carousel ───────────────────────────────────────────────
  const slides = document.querySelectorAll('.hero__carousel-slide');
  if (slides.length > 1) {
    let current = 0;

    function activateSlide(index) {
      const slide = slides[index];
      // Lazy-set background-image from data-bg on first activation
      if (slide.dataset.bg && !slide.style.backgroundImage) {
        slide.style.backgroundImage = `url('${slide.dataset.bg}')`;
      }
      slides[current].classList.remove('is-active');
      current = index;
      slide.classList.add('is-active');
    }

    const timer = setInterval(() => {
      activateSlide((current + 1) % slides.length);
    }, 5000);
    window.addEventListener('routechange', () => clearInterval(timer), { once: true });
  }

  // ── Selected work ─────────────────────────────────────────────────────────
  initDeck();


  // ── Lymora stat counters ──────────────────────────────────────────────────
  // Count each stat number from 0 up to its data-count target on scroll in.
  // Ease-out cubic over ~1.6s. Reduced motion sets the final value instantly.
  (function initLymoraCounters() {
    const stats = Array.from(document.querySelectorAll('.lymora-feature__stat[data-count]'));
    if (!stats.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function format(el, value) {
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      return `${prefix}${value}${suffix}`;
    }

    if (reduced) {
      stats.forEach((el) => {
        const target = parseInt(el.dataset.count, 10);
        const numEl  = el.querySelector('.lymora-feature__stat-num');
        if (numEl) numEl.textContent = format(el, target);
      });
      return;
    }

    function animate(el) {
      const target = parseInt(el.dataset.count, 10);
      const numEl  = el.querySelector('.lymora-feature__stat-num');
      if (!numEl || !Number.isFinite(target)) return;

      const duration = 1600;
      const start    = performance.now();

      function step(now) {
        const t     = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
        const value = Math.round(target * eased);
        numEl.textContent = format(el, value);
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    stats.forEach((s) => io.observe(s));

    window.addEventListener('routechange', () => io.disconnect(), { once: true });
  })();

  // Cal.com namespace
  if (typeof Cal !== 'undefined' && Cal.ns?.['30min']) {
    Cal.ns['30min']('ui', { theme: 'dark', hideEventTypeDetails: false, layout: 'month_view' });
  }

  // ── Testimonials carousel ─────────────────────────────────────────────────
  const track    = document.getElementById('testimonials-track');
  const prevBtn  = document.getElementById('testimonials-prev');
  const nextBtn  = document.getElementById('testimonials-next');

  if (track && prevBtn && nextBtn) {
    const cards   = track.querySelectorAll('.testimonial-card');
    const total   = cards.length;
    let index     = 0;

    function getCardStep() {
      // Card width + gap (16px), read from DOM so it's responsive-aware
      const card = cards[0];
      const gap  = parseInt(getComputedStyle(track).gap) || 16;
      return card.offsetWidth + gap;
    }

    function getMaxIndex() {
      // Desktop shows 3 cards; mobile shows 1
      const visible = window.innerWidth >= 768 ? 3 : 1;
      return Math.max(0, total - visible);
    }

    function update(newIndex) {
      index = Math.max(0, Math.min(newIndex, getMaxIndex()));
      track.style.transform = `translateX(-${index * getCardStep()}px)`;
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index >= getMaxIndex();
    }

    prevBtn.addEventListener('click', () => { update(index - 1); resetAutoTimer(); });
    nextBtn.addEventListener('click', () => { update(index + 1); resetAutoTimer(); });

    let autoTimer = null;
    let isPaused  = false;

    function startAutoTimer() {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => {
        if (!isPaused) update(index >= getMaxIndex() ? 0 : index + 1);
      }, 5000);
    }

    function resetAutoTimer() {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => {
        if (!isPaused) update(index >= getMaxIndex() ? 0 : index + 1);
      }, 5000);
    }

    // Pause on hover: flag approach avoids stale interval ID bugs
    const wrap = track.closest('.testimonials-wrap');
    if (wrap) {
      wrap.addEventListener('mouseenter', () => { isPaused = true; });
      wrap.addEventListener('mouseleave', () => { isPaused = false; });
    }

    // Touch swipe on mobile
    let touchStartX = 0;
    track.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      isPaused = true;
    }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const delta = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 50) update(delta > 0 ? index + 1 : index - 1);
      isPaused = false;
    });

    // Start auto-scroll only when section is scrolled into view
    const section = document.getElementById('testimonials');
    if (section) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              startAutoTimer();
            } else {
              clearInterval(autoTimer);
              autoTimer = null;
            }
          });
        },
        { threshold: 0.3 }
      );
      sectionObserver.observe(section);
    }

    // Set initial disabled state
    update(0);
  }

  // ── FAQ accordion ─────────────────────────────────────────────────────────
  document.querySelectorAll('.faq-item__question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item   = btn.closest('.faq-item');
      const isOpen = item.classList.contains('is-open');

      // Close all open items
      document.querySelectorAll('.faq-item.is-open').forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('.faq-item__question')?.setAttribute('aria-expanded', 'false');
      });

      // Toggle clicked item
      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}
