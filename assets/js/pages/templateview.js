/**
 * templateview.js: One template, full size, with a bar on top for trying a
 * business name on it.
 */

import { TEMPLATES_DATA } from '../data/templates.js';
import { rename, askFor, savedName, saveName } from '../utils/rename.js';

export function render(slug) {
  const tpl = TEMPLATES_DATA.find(t => t.slug === slug);

  if (!tpl) {
    return `
      <section class="page-container" style="padding-top:160px;text-align:center;">
        <h1 style="font-size:var(--text-2xl);margin-bottom:var(--space-md);">I don&rsquo;t have that template.</h1>
        <a href="/templates" class="link-arrow">See the ones I do have</a>
      </section>
    `;
  }

  return `
    <div class="tv">
      <div class="tv__bar">
        <a class="tv__back" href="/templates" aria-label="Back to all templates">
          <i class="ph ph-arrow-left" aria-hidden="true"></i><span>${tpl.kind}</span>
        </a>
        ${tpl.brand ? `
        <label class="tv__name">
          <span>Your business name</span>
          <input id="tv-name" type="text" maxlength="32" placeholder="Type your business name" autocomplete="organization" spellcheck="false">
        </label>` : ''}
        <a class="tv__ask" id="tv-ask">I want this one</a>
      </div>
      <iframe class="tv__frame" id="template-frame" src="/templates/${tpl.slug}/preview" title="${tpl.business}, a ${tpl.kind.toLowerCase()} website"></iframe>
    </div>
  `;
}

export function init(slug) {
  const tpl = TEMPLATES_DATA.find(t => t.slug === slug);
  if (!tpl) return;

  document.title = `${tpl.kind} template | Michael Mgbah`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', tpl.description);

  const frame = document.getElementById('template-frame');
  const input = document.getElementById('tv-name');
  const ask = document.getElementById('tv-ask');

  function put() {
    const name = input?.value || '';
    rename(frame.contentDocument, tpl.brand, name);
    ask.href = askFor(tpl, name);
    if (ask.href.startsWith('https://wa.me')) { ask.target = '_blank'; ask.rel = 'noopener'; }
  }

  if (input) {
    input.value = savedName();
    input.addEventListener('input', () => { saveName(input.value); put(); });
    input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
  }

  const ready = () => { put(); frame.contentDocument.fonts?.ready.then(put); };
  frame.addEventListener('load', ready);
  if (frame.contentDocument?.readyState === 'complete' && frame.contentDocument.body?.childElementCount) ready();
  put();

  const fit = () => {
    frame.style.height = `${window.innerHeight - frame.getBoundingClientRect().top - window.scrollY}px`;
    put();
  };
  fit();
  window.addEventListener('resize', fit);

  const fab = document.getElementById('fab');
  fab?.classList.add('fab--left');

  window.addEventListener('routechange', () => {
    window.removeEventListener('resize', fit);
    fab?.classList.remove('fab--left');
  }, { once: true });
}
