/**
 * about.js: About page
 * Sections: Header → Two-column (bio/skills/exp + portrait) →
 *           Philosophy → Stats → What I Bring → Companies → CTA
 * Experience rows open role-detail modals (bottom drawer on mobile).
 */

import { initAllWorkCarousels } from '../utils/work-carousel.js';

const SKILLS_PRIMARY = [
  'PHP', 'Laravel', 'JavaScript', 'MySQL', 'PostgreSQL',
  'REST APIs', 'Git', 'Linux',
];

const SKILLS_SECONDARY = [
  'React', 'Node.js', 'MongoDB', 'Docker',
  'Photoshop', 'Illustrator',
];

const EXPERIENCE = [
  { role: 'Director Development',       company: 'Zirostack',          year: 'Jan 2026 to Present',   key: 'zirostack'      },
  { role: 'Intern Teacher',             company: 'NIIT Port Harcourt', year: 'Oct 2025 – Jan 2026',   key: 'niit'           },
  { role: 'Video Editor',               company: 'Creedlance',         year: 'Early 2025',            key: 'creedlance'     },
  { role: 'CEO & Lead Engineer',        company: 'Lymora',             year: 'Jan 2024 to Present',   key: 'lymora'         },
  { role: 'Freelance Graphic Designer', company: 'Freelance',          year: '2021 to Present', key: 'graphic-design' },
  { role: 'Freelance Developer',        company: 'Freelance',          year: '2019 to Present', key: 'freelance'      },
];

// Role detail content: one entry per EXPERIENCE key.
const ROLE_DETAILS = {
  freelance: [
    'Building backend-heavy web apps for startups, small teams, and individual founders since 2019.',
    'Clients across West Africa and Europe. Remote, async, no hand-holding required.',
    'Work spans REST API design, database architecture, payment integrations (Paystack, Flutterwave), and full-stack builds.',
    'Primary stack: PHP (native + Laravel), JavaScript (Node.js + vanilla), MySQL, PostgreSQL.',
    'This is how I self-fund Lymora.',
  ],
  'graphic-design': [
    'Freelance graphic design work running alongside development since 2021.',
    'Brand identities, logos, marketing assets, and print materials for startups and small businesses.',
    'Primary tools: Adobe Photoshop and Illustrator.',
    'Design thinking directly informs how I approach UI and product decisions in development work.',
  ],
  lymora: [
    'Founded Lymora in January 2024. No co-founder, no external funding. Built from zero.',
    'Architected the full backend: multi-tenant PHP API, JWT auth, Paystack integration, role-based access control.',
    'Shipped Lymora Learn. It works from the department\'s own past papers and ranks every topic by how often that examiner asks it.',
    'Lymora Verify, an editor for student projects, is in the works.',
    'Grew the team to nine people across engineering, design, and operations.',
    '200+ paying students. ₦650k+ revenue. Self-funded entirely through freelance work.',
  ],
  creedlance: [
    'Edited the full library of tutorial, how-to, and marketing videos for Creedlance across late 2024 into early 2025.',
    'Work covered screen recordings, voiceover sync, motion text, colour grading, and export optimisation for social and web.',
    'Delivered consistently to a fast-moving content schedule without missing a deadline.',
  ],
  niit: [
    'Taught web development fundamentals to new students at NIIT Port Harcourt.',
    'Covered HTML, CSS, JavaScript, and introductory PHP across structured practical sessions.',
    'Ran hands-on code reviews and project walkthroughs for class cohorts.',
    'Interesting being on the other side of the classroom after spending five years as a student there.',
  ],
  zirostack: [
    'Leading development at Zirostack since January 2026.',
    'Overseeing technical direction, system architecture, and the engineering workflow.',
  ],
};

const STATS = [
  { number: '8',    label: 'Years in tech'     },
  { number: '10+',  label: 'Projects shipped'  },
  { number: '9',    label: 'People at Lymora'  },
  { number: '200+', label: 'Users on Lymora'   },
];

const CLIENTS = [
  { name: 'Lymora',             image: '/assets/images/clients/lymora.webp',     href: 'https://lymoralabs.com'    },
  { name: 'NIIT Port Harcourt', image: '/assets/images/clients/niit.webp',      href: 'https://niit.mgbah.dev'  },
  { name: 'Zirostack',          image: '/assets/images/clients/zirostack.webp',  href: 'https://zirostack.com'  },
  { name: 'Creedlance',         image: '/assets/images/clients/creedlance.webp', href: 'https://creedlance.com' },
  { name: 'CyberCyn', image: '/assets/images/clients/cybercyn.webp', href: '/projects' },
];

function animateCounter(el, target, duration = 1400) {
  const start = performance.now();
  function tick(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/**
 * Client card as a work-carousel slide, solid dark card, centred client
 * logo, small-caps client name below, ↗ arrow bottom-right. Same peek +
 * autoplay behaviour as the home-page Selected Work carousel.
 */
function clientCarouselCard({ name, image, href }, index, total) {
  return `
    <article class="work-carousel__slide"
             data-index="${index}"
             aria-roledescription="slide"
             aria-label="${index + 1} of ${total}: ${name}">
      <a href="${href}"
         class="work-carousel__slide-link"
         target="_blank"
         rel="noopener noreferrer"
         aria-label="Visit ${name}">
        <div class="work-carousel__slide-media work-carousel__slide-media--client">
          <img class="work-carousel__client-logo"
               src="${image}"
               alt="${name}"
               loading="lazy"
               width="1280" height="720">
          <span class="work-carousel__slide-cta" aria-hidden="true">
            <i class="ph ph-arrow-up-right"></i>
          </span>
        </div>
      </a>
    </article>
  `;
}

export function render() {
  // ── Skill pills with staggered entrance animation ────────────────────────
  // animation-delay is set inline; the CSS keyframe fires when parent gets .is-revealed
  const skillPillsPrimary = SKILLS_PRIMARY.map((s, i) => {
    const delay = (i * 0.06).toFixed(2);
    return `<span class="skill-pill" style="animation-delay:${delay}s">${s}</span>`;
  }).join('');

  const skillPillsSecondary = SKILLS_SECONDARY.map((s, i) => {
    const delay = ((SKILLS_PRIMARY.length + i) * 0.06).toFixed(2);
    return `<span class="skill-pill skill-pill--secondary" style="animation-delay:${delay}s">${s}</span>`;
  }).join('');

  // ── Experience table rows ─────────────────────────────────────────────────
  const expRows = EXPERIENCE.map(({ role, company, year, key }) => `
    <tr class="fade-up">
      <td>
        <span class="exp-role-name">${role}</span>
        <button class="exp-role-link" data-role="${key}" aria-label="View details for ${role} at ${company}">
          My Role &nearr;
        </button>
      </td>
      <td>${company}</td>
      <td>${year}</td>
    </tr>
  `).join('');

  // ── Stats: split into numeric + suffix for counter animation ────────────
  const statCells = STATS.map(({ number, label }) => {
    const match  = number.match(/^(\d+)(.*)$/);
    const num    = match ? match[1] : number;
    const suffix = match ? match[2] : '';
    return `
      <div class="stat scale-in">
        <span class="stat__number">
          <span class="stat-count" data-target="${num}">0</span>${suffix}
        </span>
        <span class="stat__label">${label}</span>
      </div>
    `;
  }).join('');

  // ── About H1: word-split across two lines ─────────────────────────────────
  const line1Words = 'Started in 2019.'.split(' ');
  const line2Words = 'Still going.'.split(' ');
  const baseDelay = 0.1;
  const stagger   = 0.08;

  const line1Spans = line1Words.map((word, i) => {
    const delay = (baseDelay + i * stagger).toFixed(2);
    return `<span class="hero__name--word" style="animation-delay:${delay}s">${word}</span>`;
  }).join(' ');

  const line2Spans = line2Words.map((word, i) => {
    const delay = (baseDelay + (line1Words.length + i) * stagger).toFixed(2);
    return `<span class="hero__name--word" style="animation-delay:${delay}s">${word}</span>`;
  }).join(' ');

  const aboutHeading = `${line1Spans}<br>${line2Spans}`;

  return `
    <article class="page-container" aria-label="About Michael Mgbah">

      <!-- Header -->
      <header style="padding-top: var(--space-xl); margin-bottom: var(--space-xl);">
        <p class="section-label fade-in">About</p>
        <h1 class="hero__name words-split" style="font-size: clamp(var(--text-2xl), 5vw, var(--text-4xl)); letter-spacing: -0.03em; line-height: 1.05;">
          ${aboutHeading}
        </h1>
      </header>

      <!-- Two-column layout -->
      <div class="about-layout">

        <!-- Left column: bio, skills, experience -->
        <div class="about-left">

          <div class="about-bio">
            <p class="fade-up">
              It was Blender first, then graphic design, then websites. By 15 I was writing code. The full stack program at NIIT Port Harcourt gave some structure to something that was already moving.
            </p>
            <p class="fade-up" style="margin-top: var(--space-md);">
              These days I run Lymora, a startup I built from scratch and pay for with freelance work. Backend is where I&rsquo;m most dangerous, but I&rsquo;ve never handed off a frontend and called it done. I build it, design it and ship it.
            </p>
            <p class="fade-up" style="margin-top: var(--space-md);">
              Doing both teaches you things. The code tells me what the design got wrong, and the design tells me what the code still has to do.
            </p>
            <p class="fade-up" style="margin-top: var(--space-md);">
              All credit to God.
            </p>
          </div>

          <!-- Skills -->
          <div style="margin-bottom: var(--space-lg); margin-top: var(--space-lg);">
            <p class="section-label fade-in">Skills</p>
            <div class="skill-pills skill-pills--animated" id="skill-pills-wrap">
              ${skillPillsPrimary}
              ${skillPillsSecondary}
            </div>
          </div>

          <!-- Experience -->
          <div>
            <p class="section-label fade-in">Experience</p>
            <table class="experience-table" aria-label="Work experience">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Company</th>
                  <th style="text-align:right;">Year</th>
                </tr>
              </thead>
              <tbody>
                ${expRows}
              </tbody>
            </table>
          </div>

        </div>

        <!-- Right column: video -->
        <div class="about-portrait fade-in">
          <div class="about-portrait__image about-portrait__video-wrap">
            <video
              src="/assets/images/profile/myvid.MP4"
              autoplay
              muted
              loop
              playsinline
              aria-label="Michael Mgbah"
            ></video>
          </div>
          <p class="about-portrait__caption">Michael Mgbah, Port Harcourt, NG</p>
        </div>

      </div>

      <!-- Philosophy block -->
      <div class="philosophy-block fade-up">
        <p class="section-label fade-in">Philosophy</p>
        <p class="philosophy-block__quote">
          I am a man of fortune, and I must seek my fortune
        </p>
      </div>

      <!-- Stats row -->
      <div class="stats-row" id="about-stats" aria-label="Statistics">
        ${statCells}
      </div>

      <!-- What you're hiring -->
      <section class="hire" aria-labelledby="hire-title">
        <h2 class="hire__title fade-up" id="hire-title">What you&rsquo;re actually hiring.</h2>
        <div class="hire__grid">
          <article class="hp hp--code fade-up">
<pre aria-hidden="true">DB::<b>transaction</b>(function () {

  $from-&gt;<b>lock</b>();

  if ($from-&gt;balance &lt; $kobo) {
    throw new <b>NotEnoughMoney</b>;
  }

  $ledger-&gt;<b>debit</b>($from, $kobo);
  $ledger-&gt;<b>credit</b>($to, $kobo);

});</pre>
            <h3>The boring parts, done right.</h3>
            <p>Payments, backups, permissions. Nobody claps for them until they break, so I start there.</p>
          </article>
          <article class="hp hp--lymora fade-up">
            <img src="/assets/images/clients/lymora.webp" alt="Lymora" loading="lazy" width="500" height="500">
            <h3>I run a company too.</h3>
            <p>Lymora is my startup, and I pay for it with freelance work. A wasted week comes out of my own pocket, so I won&rsquo;t waste yours.</p>
          </article>
          <article class="hp hp--class fade-up">
            <img src="/assets/images/clients/niit.webp" alt="NIIT" loading="lazy" width="96" height="96">
            <h3>Student, then teacher.</h3>
            <p>I spent five years learning at NIIT Port Harcourt. Then they called me back to teach the class.</p>
          </article>
          <article class="hp hp--eye fade-up">
            <h3>And an eye.</h3>
            <p>I made flyers before I made databases. You can tell from the software.</p>
          </article>
        </div>
      </section>

      <!-- Companies worked with: peek-through carousel (same shell as home Selected Work) -->
      <div class="clients-section">
        <p class="section-label fade-in">Companies</p>
        <h2 class="section-h2 fade-up">
          Some of the teams <span class="text-muted">I&rsquo;ve built for</span>
        </h2>
      </div>

      <div class="work-carousel work-carousel--clients"
           role="region"
           aria-roledescription="carousel"
           aria-label="Companies I've worked with"
           tabindex="0">
        <div class="work-carousel__viewport">
          <div class="work-carousel__track">
            ${CLIENTS.map((c, i) => clientCarouselCard(c, i, CLIENTS.length)).join('')}
          </div>
        </div>

        <div class="container work-carousel__container">
          <div class="work-carousel__controls">
            <div class="work-carousel__dots" role="tablist" aria-label="Slide navigation">
              ${CLIENTS.map((_, i) => `
                <button type="button"
                        class="work-carousel__dot"
                        role="tab"
                        aria-label="Go to slide ${i + 1} of ${CLIENTS.length}"
                        data-index="${i}">
                  <span class="work-carousel__dot-fill" aria-hidden="true"></span>
                </button>
              `).join('')}
            </div>

            <div class="work-carousel__arrows">
              <button type="button"
                      class="work-carousel__arrow work-carousel__playpause"
                      aria-label="Pause autoplay"
                      aria-pressed="false">
                <i class="ph ph-pause work-carousel__playpause-icon work-carousel__playpause-icon--pause" aria-hidden="true"></i>
                <i class="ph ph-play work-carousel__playpause-icon work-carousel__playpause-icon--play" aria-hidden="true"></i>
              </button>
              <button type="button"
                      class="work-carousel__arrow"
                      data-dir="prev"
                      aria-label="Previous company">
                <i class="ph ph-arrow-left" aria-hidden="true"></i>
              </button>
              <button type="button"
                      class="work-carousel__arrow"
                      data-dir="next"
                      aria-label="Next company">
                <i class="ph ph-arrow-right" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- CTA -->
      <div class="cta-banner-section fade-up" style="padding: var(--space-xl) 0 var(--space-2xl);">
        <div class="cta-banner">
          <div class="cta-banner__content">
            <h2 class="cta-banner__heading">Check me out<br>on X.</h2>
            <p class="cta-banner__sub">I post about building products, engineering, and the startup life.</p>
            <div style="margin-top: var(--space-lg);">
              <a href="https://x.com/_mgbah" class="btn btn-primary" target="_blank" rel="noopener">Follow @_mgbah &rarr;</a>
            </div>
          </div>
        </div>
      </div>

    </article>

    <!-- ===== EXPERIENCE ROLE MODAL (desktop: centered / mobile: bottom drawer) ===== -->
    <div class="exp-modal-overlay" id="exp-modal-overlay" aria-hidden="true">
      <div class="exp-modal" id="exp-modal" role="dialog" aria-modal="true" aria-labelledby="exp-modal-role">
        <!-- Drag handle: only visible on mobile (bottom drawer) -->
        <div class="exp-modal__drag-indicator" aria-hidden="true"></div>
        <div class="exp-modal__header">
          <div class="exp-modal__title-wrap">
            <p class="exp-modal__role" id="exp-modal-role"></p>
            <p class="exp-modal__company" id="exp-modal-company"></p>
          </div>
          <button class="exp-modal__close" id="exp-modal-close" aria-label="Close">
            <i class="ph ph-x"></i>
          </button>
        </div>
        <ul class="exp-modal__points" id="exp-modal-points"></ul>
      </div>
    </div>
  `;
}

export function init() {
  // ── Scroll entrance animations ──────────────────────────────────────────
  const animatables = document.querySelectorAll(
    '[aria-label="About Michael Mgbah"] .fade-up, ' +
    '[aria-label="About Michael Mgbah"] .fade-in, ' +
    '[aria-label="About Michael Mgbah"] .scale-in, ' +
    '.about-portrait.fade-in'
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  animatables.forEach((el) => observer.observe(el));

  // ── Companies carousel (same shell as home Selected Work) ───────────────
  initAllWorkCarousels();

  // ── Skill pills staggered reveal ─────────────────────────────────────────
  const skillsWrap = document.getElementById('skill-pills-wrap');
  if (skillsWrap) {
    const skillsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            skillsWrap.classList.add('is-revealed');
            skillsObserver.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    skillsObserver.observe(skillsWrap);
  }

  // ── Stat counters ────────────────────────────────────────────────────────
  const statsSection = document.getElementById('about-stats');
  const countEls     = document.querySelectorAll('#about-stats .stat-count');
  let   countersStarted = false;

  if (statsSection && countEls.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !countersStarted) {
            countersStarted = true;
            countEls.forEach((el) => {
              animateCounter(el, parseInt(el.dataset.target, 10));
            });
            counterObserver.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );
    counterObserver.observe(statsSection);
  }

  // ── Experience role modals ─────────────────────────────────────────────────
  // Move the overlay to document.body so position:fixed works correctly:
  // GSAP leaves a transform on #app which would otherwise create a new
  // containing block and break fixed positioning inside it.
  const overlay   = document.getElementById('exp-modal-overlay');
  if (overlay) document.body.appendChild(overlay);

  const closeBtn  = document.getElementById('exp-modal-close');
  const roleEl    = document.getElementById('exp-modal-role');
  const companyEl = document.getElementById('exp-modal-company');
  const pointsEl  = document.getElementById('exp-modal-points');

  if (!overlay) return;

  function openModal(key) {
    const points = ROLE_DETAILS[key];
    const exp    = EXPERIENCE.find(e => e.key === key);
    if (!points || !exp) return;

    roleEl.textContent    = exp.role;
    companyEl.textContent = `${exp.company}  ·  ${exp.year}`;
    pointsEl.innerHTML    = points.map(p => `<li>${p}</li>`).join('');

    overlay.removeAttribute('aria-hidden');
    // Force a reflow so the browser registers the closed state (opacity:0 /
    // translateY offset) before we add 'is-open', otherwise the move to body
    // and the class addition collapse into one paint and the transition is skipped.
    overlay.getBoundingClientRect();
    requestAnimationFrame(() => {
      overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      closeBtn?.focus();
    });
  }

  function closeModal() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Open on button click
  document.querySelectorAll('.exp-role-link').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.role));
  });

  // Close on X button
  closeBtn?.addEventListener('click', closeModal);

  // Close on backdrop click (not on the modal itself)
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  // Close on Escape: removed when page changes
  const onKeydown = (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeModal();
  };
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('routechange', () => {
    document.removeEventListener('keydown', onKeydown);
    closeModal();
    overlay?.remove();
  }, { once: true });
}
