/**
 * demos.js: "Go on, break it", the Platforms panel on the Services page.
 * Four ways to attack a system and what it does about each one. Every answer
 * comes from a real project; the names and numbers are invented.
 */

const ATTACKS = [
  {
    try: 'Pay twice in the same second',
    label: 'left in the wallet',
    steps: [
      ['₦5,000', 'Two payments of ₦5,000 land together. There\'s only ₦5,000 in there.'],
      ['₦5,000', 'The first one locks the wallet. The second has to wait outside.'],
      ['₦0', 'The first goes through and the wallet opens again.'],
      ['₦0', 'The second looks, finds nothing left, and gets refused.'],
    ],
    end: 'Paid once. I wrote tests that keep trying to cheat this, and they keep losing.',
    link: { href: '/projects/fintech-platform', label: 'It\'s from Kolanut' },
  },
  {
    try: 'Open another clinic\'s patients',
    label: 'patients found',
    steps: [
      ['0', 'A nurse at Garden Clinic signs in.'],
      ['0', 'She searches for a patient who belongs to Harbour Clinic.'],
      ['0', 'Every clinic has its own database, and her login only opens Garden\'s.'],
    ],
    end: 'There was nothing in the room to find.',
    link: { href: '/projects/africhart-emr', label: 'It\'s from AfriChart' },
  },
  {
    try: 'Take the site down at 2am',
    label: 'in the morning',
    steps: [
      ['02:14', 'The site doesn\'t answer. Could be a hiccup, so nobody gets woken up yet.'],
      ['02:19', 'Checked again. Still nothing, so it messages me.'],
      ['02:31', 'It\'s back on.'],
    ],
    end: 'I heard it from my own system. The client slept through it.',
    link: { href: '/projects/opscenter', label: 'It\'s from opscenter' },
  },
  {
    try: 'Lose the whole server',
    label: 'patient records',
    steps: [
      ['1,204', 'Everything\'s running.'],
      ['0', 'The server dies and takes everything on it.'],
      ['0', 'Last night\'s backup is in a different place, locked. It gets opened and loaded.'],
      ['1,204', 'Counted against the old number. They match.'],
    ],
    end: 'I\'ve done this restore for real. My first set of instructions was wrong, so I\'m glad I tried on a quiet day.',
    link: { href: '/projects/africhart-emr', label: 'It\'s from AfriChart' },
  },
];

export const breakItHTML = () => `
  <div class="brk" data-brk>
    <h3 class="brk__title">Go on, break it.</h3>
    <div class="brk__tries" role="group" aria-label="Ways to break it">
      ${ATTACKS.map((a, i) => `<button type="button" data-try="${i}" aria-pressed="false">${a.try}</button>`).join('')}
    </div>
    <div class="brk__out" aria-live="polite" data-out></div>
    <p class="brk__note">Sample data</p>
  </div>`;

const STEP_MS = 1100;

export function initBreakIt(root = document) {
  const el = root.querySelector('[data-brk]');
  if (!el) return;
  const out = el.querySelector('[data-out]');
  const buttons = [...el.querySelectorAll('[data-try]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];
  const stop = () => { timers.forEach(clearTimeout); timers = []; };

  function run(a) {
    stop();
    out.innerHTML = `
      <p class="brk__big"><strong></strong><span>${a.label}</span></p>
      <ol class="brk__steps">${a.steps.map(([, text]) => `<li hidden>${text}</li>`).join('')}</ol>
      <p class="brk__end" hidden>${a.end} <a href="${a.link.href}">${a.link.label}</a></p>`;
    const big = out.querySelector('strong');
    const items = [...out.querySelectorAll('li')];
    const show = i => { big.textContent = a.steps[i][0]; items[i].hidden = false; };
    const finish = () => { out.querySelector('.brk__end').hidden = false; };
    show(0);
    if (reduced) { items.forEach((_, i) => show(i)); finish(); return; }
    items.slice(1).forEach((_, i) => timers.push(setTimeout(() => show(i + 1), STEP_MS * (i + 1))));
    timers.push(setTimeout(finish, STEP_MS * items.length));
  }

  const pick = b => {
    seen.disconnect();
    buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    run(ATTACKS[Number(b.dataset.try)]);
  };

  // The first one plays by itself when the panel arrives, so there's something to see.
  const seen = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) pick(buttons[0]);
  }, { threshold: 0.4 });
  seen.observe(el);

  buttons.forEach(b => b.addEventListener('click', () => pick(b)));
  window.addEventListener('routechange', () => { stop(); seen.disconnect(); }, { once: true });
}
