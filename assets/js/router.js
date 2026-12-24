/**
 * router.js: Vanilla SPA router using History API
 * Intercepts internal link clicks, swaps page content, handles back/forward.
 */

import { pageExit, pageEnter } from './utils/transitions.js';
import { destroyParticles } from './components/particles.js';
import { showLoader, hideLoader } from './components/loader.js';

const META = {
  '/':           { title: 'Michael Mgbah, Full Stack Developer', desc: 'Full stack developer in Port Harcourt and founder of Lymora. I build websites and the platforms businesses run on.' },
  '/about':      { title: 'About | Michael Mgbah', desc: 'The story behind the developer.' },
  '/projects':   { title: 'Projects | Michael Mgbah', desc: 'Six featured projects, each told as a story.' },
  '/services':   { title: 'Services | Michael Mgbah', desc: 'Websites and platforms first. Then brands, flyers and video.' },
  '/lymora':     { title: 'Lymora | Michael Mgbah', desc: 'The company I started in January 2024. We build for Nigerian students. Exam prep is live, and an editor for student projects is in the works.' },
  '/contact':    { title: 'Contact | Michael Mgbah', desc: 'Write to me, book 30 minutes, or send a WhatsApp message. Michael Mgbah, full stack developer in Port Harcourt.' },
  '/templates':  { title: 'Templates | Michael Mgbah', desc: 'Type your business name and see it on a real website. Hotels, law firms, dentists, schools, property and labs.' },
  '/card':      { title: 'Good to meet you | Michael Mgbah', desc: "I'm Michael. I build websites and the platforms businesses run on, and I run Lymora.", noindex: true },   // the QR on my business card
};

// Pages that moved. The server answers the same paths with a 301 (.htaccess).
const REDIRECTS = {
  '/projects/lymora-housing': '/lymora',
};

export class Router {
  constructor() {
    this.routes = {
      '/':           () => import('./pages/home.js'),
      '/about':      () => import('./pages/about.js'),
      '/projects':   () => import('./pages/projects.js'),
      '/services':   () => import('./pages/services.js'),
      '/lymora':     () => import('./pages/lymora.js'),
      '/contact':    () => import('./pages/contact.js'),
      '/templates':  () => import('./pages/templates.js'),
      '/card':       () => import('./pages/card.js'),
    };

    this._firstLoad = true;
    this._onClick = this._onClick.bind(this);
    this._onPopState = this._onPopState.bind(this);
  }

  init() {
    // Intercept all clicks at the document level
    document.addEventListener('click', this._onClick);

    // Handle browser back/forward
    window.addEventListener('popstate', this._onPopState);

    // Render the initial route
    this.navigate(window.location.pathname, false);
  }

  async navigate(path, pushState = true) {
    // Normalise path: strip trailing slash except for root
    const normPath = path.length > 1 ? path.replace(/\/$/, '') : path;

    const movedTo = REDIRECTS[normPath];
    if (movedTo) {
      history[pushState ? 'pushState' : 'replaceState']({}, '', movedTo);
      return this.navigate(movedTo, false);
    }
    let route = this.routes[normPath];

    // Dynamic case study routes: /projects/:slug
    if (!route && /^\/projects\/[^/]+$/.test(normPath)) {
      const slug = normPath.split('/')[2];
      route = () =>
        // Featured projects are told as stories; the rest keep the plain page.
        import('./pages/story.js')
          .then(async mod => {
            if (!mod.hasStory(slug)) return import('./pages/casestudy.js');
            await mod.load(slug);
            return mod;
          })
          .then(mod => ({
            render: () => mod.render(slug),
            init:   () => mod.init(slug),
          }));
    }

    // Dynamic design study routes: /designs/:slug
    if (!route && /^\/designs\/[^/]+$/.test(normPath)) {
      const slug = normPath.split('/')[2];
      route = () =>
        import('./pages/designstudy.js').then(mod => ({
          render: () => mod.render(slug),
          init:   () => mod.init(slug),
        }));
    }

    // Dynamic template viewer routes: /templates/:slug
    if (!route && /^\/templates\/[^/]+$/.test(normPath)) {
      const slug = normPath.split('/')[2];
      route = () =>
        import('./pages/templateview.js').then(mod => ({
          render: () => mod.render(slug),
          init:   () => mod.init(slug),
        }));
    }

    // Show loader for all navigations except the very first page load
    const isFirstLoad = this._firstLoad;
    this._firstLoad = false;
    if (!isFirstLoad) showLoader();

    // Destroy particles before leaving any page (no-op if not on home)
    destroyParticles();

    await pageExit();

    const appEl = document.getElementById('app');

    if (!route) {
      if (pushState) history.pushState({}, '', normPath);
      appEl.innerHTML = this._notFound(normPath);
      this._updateMeta(normPath);
      window.dispatchEvent(new CustomEvent('routechange', { detail: { path: normPath } }));
      hideLoader();
      await pageEnter();
      return;
    }

    if (pushState) history.pushState({}, '', normPath);

    try {
      const mod = await route();
      appEl.innerHTML = mod.render();
      this._updateMeta(normPath);
      // Dispatch before pageEnter so nav active state is correct as content fades in
      window.dispatchEvent(new CustomEvent('routechange', { detail: { path: normPath } }));
      hideLoader();
      await pageEnter();
      mod.init?.();
    } catch (err) {
      appEl.innerHTML = this._error();
      hideLoader();
      await pageEnter();
    }
  }

  _onClick(e) {
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href) return;

    // Only intercept same-origin, non-hash, non-external links
    if (
      link.origin !== window.location.origin ||
      link.hasAttribute('target') ||
      link.hasAttribute('download') ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:')
    ) return;

    e.preventDefault();
    if (link.pathname === window.location.pathname) return;
    this.navigate(link.pathname);
  }

  _onPopState() {
    this.navigate(window.location.pathname, false);
  }

  _updateMeta(path) {
    const url = window.location.origin + path;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
    document.querySelector('meta[name="robots"]')?.setAttribute('content', META[path]?.noindex ? 'noindex' : 'index, follow');

    // Case study pages update their own title in init(), set a generic placeholder here
    if (/^\/projects\/[^/]+$/.test(path)) {
      document.title = 'Project | Michael Mgbah';
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', 'Project case study by Michael Mgbah');
      return;
    }
    if (/^\/designs\/[^/]+$/.test(path)) {
      document.title = 'Design | Michael Mgbah';
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', 'Design case study by Michael Mgbah');
      return;
    }
    if (/^\/templates\/[^/]+$/.test(path)) {
      document.title = 'Template | Michael Mgbah';
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', 'Website template by Michael Mgbah');
      return;
    }
    const meta = META[path] || META['/'];
    document.title = meta.title;
    const desc    = document.querySelector('meta[name="description"]');
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (desc)    desc.setAttribute('content', meta.desc);
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
  }

  _notFound(path) {
    return `
      <section class="page-container" style="padding-top: 160px; text-align: center;">
        <p class="text-muted" style="font-size: var(--text-sm); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: var(--space-md);">404</p>
        <h1 style="font-size: var(--text-2xl); margin-bottom: var(--space-md);">Page not found</h1>
        <p class="text-muted" style="margin-bottom: var(--space-lg);">Nothing at <code>${path}</code></p>
        <a href="/" style="color: var(--color-text); text-decoration: underline; text-underline-offset: 4px;">Go home</a>
      </section>
    `;
  }

  _error() {
    return `
      <section class="page-container" style="padding-top: 160px; text-align: center;">
        <p class="text-muted" style="font-size: var(--text-sm); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: var(--space-md);">Error</p>
        <h1 style="font-size: var(--text-2xl); margin-bottom: var(--space-md);">Something went wrong</h1>
        <a href="/" style="color: var(--color-text); text-decoration: underline; text-underline-offset: 4px;">Go home</a>
      </section>
    `;
  }
}
