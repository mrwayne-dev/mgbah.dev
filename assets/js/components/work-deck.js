/**
 * work-deck.js: Selected work as a panel: project rows on the left, a preview
 * of the chosen one on the right. On phones each preview opens under its row.
 *
 * Previews are either a screenshot or a small live mock. Every value in the
 * mocks is invented: no real hosts, addresses or people.
 */

import { SHOWCASE } from '../data/projects.js';

const STATUS_TONE = { Live: 'ok', 'On npm': 'ok', Building: 'warn', Demo: 'idle' };

export function statusBadge(status) {
  return `<span class="status status--${STATUS_TONE[status] || 'idle'}"><span class="status__dot" aria-hidden="true"></span>${status}</span>`;
}

// ── Previews ────────────────────────────────────────────────────────────────

function shotPreview({ src, alt }) {
  return `<img class="deck-shot" src="${src}" alt="${alt}" loading="lazy" width="1280" height="808">`;
}

const OPS_SERVERS = [
  { id: 'edge-01',    load: '0.42', ram: 38 },
  { id: 'edge-02',    load: '0.87', ram: 61 },
  { id: 'mail-relay', load: '0.19', ram: 24 },
];

function opsPreview() {
  return `
    <div class="ops" data-ops>
      <div class="ops__alert" role="status" data-ops-alert hidden>
        <i class="ph ph-warning" aria-hidden="true"></i>
        <span>edge-02 stopped answering. Alert sent by email and Telegram.</span>
      </div>
      <div class="ops__tiles">
        <div class="ops__tile"><span>Servers up</span><strong data-ops-up>3</strong><small>of 3</small></div>
        <div class="ops__tile"><span>Sites up</span><strong data-ops-sites>42</strong><small>of 42</small></div>
        <div class="ops__tile ops__tile--wide">
          <span>Median response</span><strong><b data-ops-ms>184</b> ms</strong>
          <svg viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true"><polyline data-ops-line fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>
        </div>
      </div>
      <ul class="ops__rows">
        ${OPS_SERVERS.map(s => `
          <li data-ops-row="${s.id}">
            <span class="ops__name">${s.id}<small>load ${s.load}</small></span>
            <span class="ops__bar" aria-label="RAM ${s.ram}%"><i style="width:${s.ram}%"></i></span>
            <span class="status status--ok"><span class="status__dot" aria-hidden="true"></span><b data-ops-label>Up</b></span>
          </li>`).join('')}
      </ul>
      <div class="ops__foot">
        <button type="button" class="ops__btn" data-ops-toggle>Take edge-02 down</button>
        <span>Sample data</span>
      </div>
    </div>`;
}

const CLI_RUNS = {
  laravel: {
    label: 'Laravel API',
    cmd: 'npx create-php-starter my-api --mode=laravel --stack=api --db=pgsql --auth=sanctum',
    tree: ['my-api/', '  app/Http/Controllers/BaseController.php', '  app/Http/Requests/BaseRequest.php', '  app/Services/BaseService.php', '  app/Repositories/BaseRepository.php', '  routes/api.php', '  .env'],
  },
  mvc: {
    label: 'PHP MVC',
    cmd: 'npx create-php-starter my-app --mode=php --stack=mvc --db=mysql',
    tree: ['my-app/', '  app/controllers/', '  app/models/', '  app/views/', '  config/', '  public/index.php', '  .env'],
  },
};

function cliPreview() {
  return `
    <div class="cli" data-cli>
      <div class="cli__tabs" role="group" aria-label="Choose what to scaffold">
        ${Object.entries(CLI_RUNS).map(([k, r], i) => `<button type="button" data-cli-run="${k}" aria-pressed="${i === 0}">${r.label}</button>`).join('')}
      </div>
      <pre class="cli__out" data-cli-out tabindex="0" aria-label="Terminal output"></pre>
    </div>`;
}

export function previewHTML(p) {
  if (p.preview === 'ops') return opsPreview();
  if (p.preview === 'cli') return cliPreview();
  return shotPreview(p.preview);
}

// ── Deck ────────────────────────────────────────────────────────────────────

export function workDeck() {
  return `
    <div class="deck fade-up" data-deck>
      ${SHOWCASE.map((p, i) => `
        <div class="deck__item${i === 0 ? ' is-open' : ''}" data-deck-item>
          <h3 class="deck__heading">
            <button type="button" class="deck__row" id="deck-row-${i}" aria-expanded="${i === 0}" aria-controls="deck-panel-${i}">
              <span class="deck__title">${p.name}<small>${p.stackLine}</small></span>
              ${statusBadge(p.status)}
            </button>
          </h3>
          <div class="deck__panel" id="deck-panel-${i}" role="region" aria-labelledby="deck-row-${i}">
            <div class="deck__stage">${previewHTML(p)}</div>
            <div class="deck__info">
              <p>${p.shortDesc}</p>
              <a href="/projects/${p.slug}" class="link-arrow">Read the story <i class="ph ph-arrow-right" aria-hidden="true"></i></a>
            </div>
          </div>
        </div>`).join('')}
    </div>`;
}

export function initDeck() {
  document.querySelectorAll('[data-deck]').forEach(deck => {
    const items = [...deck.querySelectorAll('[data-deck-item]')];
    const rows  = items.map(i => i.querySelector('.deck__row'));

    rows.forEach((row, i) => {
      row.addEventListener('click', () => open(i));
      row.addEventListener('keydown', e => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = (i + step + rows.length) % rows.length;
        rows[next].focus();
        open(next);
      });
    });

    function open(index) {
      items.forEach((item, i) => {
        item.classList.toggle('is-open', i === index);
        rows[i].setAttribute('aria-expanded', String(i === index));
      });
      items[index].querySelector('[data-cli]')?.dispatchEvent(new CustomEvent('cli:play'));
    }
  });
  initPreviews();
}

/** Wire every live mock on the page. Timers stop on the next route change. */
export function initPreviews(root = document) {
  root.querySelectorAll('[data-ops]').forEach(initOps);
  root.querySelectorAll('[data-cli]').forEach(initCli);
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initOps(el) {
  const $ = s => el.querySelector(s);
  const points = Array.from({ length: 24 }, (_, i) => 184 + Math.round(Math.sin(i * 0.9) * 14 + Math.sin(i * 2.3) * 9));
  let down = false;

  function draw() {
    const lo = Math.min(...points) - 10, hi = Math.max(...points) + 10;
    $('[data-ops-line]').setAttribute('points',
      points.map((v, i) => `${(i / (points.length - 1)) * 120},${30 - ((v - lo) / (hi - lo)) * 28}`).join(' '));
    $('[data-ops-ms]').textContent = points[points.length - 1];
  }

  $('[data-ops-toggle]').addEventListener('click', e => {
    down = !down;
    const row = $('[data-ops-row="edge-02"]');
    row.querySelector('.status').className = `status status--${down ? 'bad' : 'ok'}`;
    row.querySelector('[data-ops-label]').textContent = down ? 'Down' : 'Up';
    row.querySelector('.ops__bar i').style.width = down ? '0%' : '61%';
    $('[data-ops-up]').textContent = down ? '2' : '3';
    $('[data-ops-sites]').textContent = down ? '29' : '42';
    $('[data-ops-alert]').hidden = !down;
    e.currentTarget.textContent = down ? 'Bring edge-02 back' : 'Take edge-02 down';
  });

  draw();
  if (reducedMotion()) return;
  const timer = setInterval(() => {
    const last = points[points.length - 1];
    const base = down ? 320 : 184;
    points.push(Math.round(last + (base - last) * 0.35 + (Math.random() - 0.5) * 26));
    points.shift();
    draw();
  }, 1600);
  window.addEventListener('routechange', () => clearInterval(timer), { once: true });
}

function initCli(el) {
  const out = el.querySelector('[data-cli-out]');
  let current = 'laravel';
  let timers = [];

  function play() {
    timers.forEach(clearTimeout);
    timers = [];
    const { cmd, tree } = CLI_RUNS[current];
    const lines = [`<span class="cli__cmd">$ ${cmd.split(' ').map(a => `<span>${a}</span>`).join(' ')}</span>`, '', ...tree, '', '<span class="cli__ok">Done.</span>'];
    if (reducedMotion()) { out.innerHTML = lines.join('\n'); return; }
    out.innerHTML = lines[0];
    lines.slice(1).forEach((line, i) => {
      timers.push(setTimeout(() => { out.innerHTML += `\n${line}`; }, 350 + i * 90));
    });
  }

  el.querySelectorAll('[data-cli-run]').forEach(btn => btn.addEventListener('click', () => {
    current = btn.dataset.cliRun;
    el.querySelectorAll('[data-cli-run]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    play();
  }));
  el.addEventListener('cli:play', play);
  play();
}
