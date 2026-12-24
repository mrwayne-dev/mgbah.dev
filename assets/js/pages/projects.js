/**
 * projects.js: Projects page
 * Sections: Header → Showcase (one row per project) → Designs section
 */

import { DESIGNS_DATA, SHOWCASE } from '../data/projects.js';
import { designWall } from '../components/design-wall.js';
import { previewHTML, initPreviews, statusBadge } from '../components/work-deck.js';

function caseHTML(p) {
  return `
    <article class="case fade-up">
      <div class="case__stage">${previewHTML(p)}</div>
      <div class="case__body">
        <div class="case__head">
          <h2 class="case__name">${p.name}</h2>
          ${statusBadge(p.status)}
        </div>
        <p class="case__desc">${p.shortDesc}</p>
        <p class="case__stack">${p.stackLine}</p>
        <a href="/projects/${p.slug}" class="btn btn-ghost" aria-label="Read the ${p.name} story">Read the story</a>
      </div>
    </article>`;
}

export function render() {

  return `
    <section class="page-container" aria-label="Projects">

      <header class="page-head">
        <h1 class="page-title fade-up">Featured projects</h1>
        <p class="page-lead fade-up">Six of them. Open any one and it&rsquo;ll tell you its own story.</p>
      </header>

      <div class="cases">${SHOWCASE.map(caseHTML).join('')}</div>

      <!-- Designs section -->
      <header class="page-head">
        <h2 class="page-title fade-up">Design work</h2>
        <p class="page-lead fade-up">Flyers, logos and identities. I still do these too.</p>
      </header>

      ${designWall()}

      <nav class="jobs" aria-label="All design work">
        ${DESIGNS_DATA.map(d => `<a href="/designs/${d.slug}">${d.name}<span>${d.category}</span></a>`).join('')}
      </nav>

    </section>
  `;
}

export function init() {
  initPreviews();

  // ── Scroll entrance animations ───────────────────────────────────────────
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
  );

  document.querySelectorAll(
    '.page-container .fade-up, .page-container .fade-in'
  ).forEach(el => observer.observe(el));
}
