/**
 * lymora.js: Lymora, the company
 * Learn gets five years of papers you can put in a better order, then the
 * results with the miss shown as big as the win. Verify gets one badly written
 * paragraph with the edits showing. Then the company in three lines, where
 * it's going, and the way in.
 */

const SITE = 'https://lymoralabs.com';

// ── Learn: a made-up course. One mark is one question in that year's paper. ──

const YEARS = [2021, 2022, 2023, 2024, 2025];
const TOPICS = [                       // in the order a syllabus would list them
  ['Introduction',      '01000'],
  ['Number systems',    '00100'],
  ['Arrays',            '10110'],
  ['Linked lists',      '11011'],
  ['Stacks and queues', '11101'],
  ['Recursion',         '01010'],
  ['Searching',         '00010'],
  ['Sorting',           '11111'],
  ['Binary trees',      '10111'],
  ['Graphs',            '00101'],
].map(([name, marks], i) => ({ name, marks, i, n: [...marks].filter(m => m === '1').length }));

// High: asked in 4 or more of the last 5 papers. Medium: 2 or 3. Low: once or never.
const level = n => (n >= 4 ? 'High' : n >= 2 ? 'Medium' : 'Low');

const ALL = TOPICS.reduce((sum, t) => sum + t.n, 0);
const ORDERS = {
  syllabus: TOPICS.map(t => t.i),
  papers: [...TOPICS].sort((a, b) => b.n - a.n || a.i - b.i).map(t => t.i),
};

const papers = () => `
  <div class="pp" data-papers>
    <div class="pp__tabs" role="group" aria-label="What order to read in">
      <button type="button" data-order="syllabus" aria-pressed="true">Start from page one</button>
      <button type="button" data-order="papers" aria-pressed="false">Start with what repeats</button>
    </div>
    <label class="pp__nights"><span>Nights left, one topic a night: <b data-n>3</b></span><input type="range" min="1" max="8" value="3"></label>
    <div class="pp__grid" role="img" aria-label="Ten topics against the last five papers, 2021 to 2025. A mark means the topic was asked that year. Each topic is ranked high, medium or low.">
      <div class="pp__years" aria-hidden="true"><span></span><span></span>${YEARS.map(y => `<i>&rsquo;${String(y).slice(2)}</i>`).join('')}</div>
      <ol aria-hidden="true">
        ${TOPICS.map(t => `<li data-topic="${t.i}"><span>${t.name}</span><em class="pp__lvl pp__lvl--${level(t.n).toLowerCase()}">${level(t.n)}</em>${[...t.marks].map(m => `<i class="${m === '1' ? 'on' : ''}"></i>`).join('')}</li>`).join('')}
      </ol>
    </div>
    <p class="pp__out" aria-live="polite"><strong data-got></strong> <span>of the ${ALL} questions they&rsquo;ve asked are about what you read.</span></p>
  </div>`;

function initPapers() {
  const el = document.querySelector('[data-papers]');
  if (!el) return;
  const rows = [...el.querySelectorAll('[data-topic]')], range = el.querySelector('input');
  const tabs = [...el.querySelectorAll('[data-order]')], list = el.querySelector('ol');
  let order = 'syllabus';

  function draw() {
    const nights = Number(range.value), seq = ORDERS[order];
    rows.forEach(r => {
      const place = seq.indexOf(Number(r.dataset.topic));
      r.style.setProperty('--y', place);
      r.classList.toggle('is-read', place < nights);
    });
    el.querySelector('[data-n]').textContent = nights;
    el.querySelector('[data-got]').textContent = seq.slice(0, nights).reduce((sum, i) => sum + TOPICS[i].n, 0);
    range.style.setProperty('--at', `${((nights - 1) / 7) * 100}%`);
    tabs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.order === order)));
  }

  list.style.setProperty('--rows', TOPICS.length);
  range.addEventListener('input', draw);
  tabs.forEach(b => b.addEventListener('click', () => { order = b.dataset.order; draw(); }));
  draw();
}

// ── Verify: a made-up project paragraph with every change showing ───────────

const EDITS = [
  { was: 'In this modern era of today, social media have became', now: 'Social media has become',
    why: 'Cut the warm-up, so the sentence starts at the point. &ldquo;Have became&rdquo; should be &ldquo;has become&rdquo;.' },
  { was: 'a very integral part of the life of students', now: 'a large part of student life',
    why: '&ldquo;A very integral part&rdquo; says one thing three times.' },
  { was: ', and it is in light of this that this study seeks to investigate the impact of it on there academic performance',
    now: '. This study looks at how it affects their academic performance',
    why: 'One sentence was doing two jobs, so now there are two. &ldquo;There&rdquo; should be &ldquo;their&rdquo;.' },
  { was: 'It is important to note that many students spends up to five hours daily', now: 'Many students spend up to five hours a day',
    why: '&ldquo;It is important to note&rdquo; adds nothing, and &ldquo;students spends&rdquo; should be &ldquo;students spend&rdquo;. The five hours stay, because that&rsquo;s your data.' },
];
const CITATION = '(Okafor, 2019)';
const LOCKED = 'Locked. Citations, quotes and data stay exactly as you wrote them.';
// The paragraph in order: a number is an edit, 'cite' is the citation, the rest is text nobody touched.
const PARAGRAPH = [0, ' ', 1, 2, ' ', 'cite', '. ', 3, ' on these platforms.'];

const verify = () => `
  <div class="vf" data-verify>
    <p class="vf__doc">${PARAGRAPH.map(part => {
      if (typeof part === 'number') {
        const e = EDITS[part];
        return `<span class="vf__e" data-e="${part}" tabindex="0" role="button" aria-label="Change ${part + 1} of ${EDITS.length}">`
          + `<del>${e.was}</del><ins>${e.now}</ins></span>`;
      }
      if (part === 'cite') return `<span class="vf__lock" data-lock tabindex="0" role="button" aria-label="Citation, locked"><i class="ph ph-lock-simple" aria-hidden="true"></i>${CITATION}</span>`;
      return part;
    }).join('')}</p>
    <div class="vf__panel">
      <p class="vf__which" data-which></p>
      <p class="vf__why" data-why aria-live="polite"></p>
      <div class="vf__do">
        <button type="button" data-pick="keep">Keep</button>
        <button type="button" data-pick="back">Put it back</button>
        <button type="button" data-pick="again" hidden>Start again</button>
      </div>
    </div>
    <p class="vf__count" data-count aria-live="polite"></p>
  </div>`;

function initVerify() {
  const el = document.querySelector('[data-verify]');
  if (!el) return;
  const edits = [...el.querySelectorAll('[data-e]')];
  const lock = el.querySelector('[data-lock]');
  const btn = pick => el.querySelector(`[data-pick="${pick}"]`);
  let picked = EDITS.map(() => null);   // 'keep' or 'back' once chosen
  let current = 0;                      // an edit's index, 'cite', or null when all are done

  function draw() {
    edits.forEach((span, i) => {
      span.classList.toggle('is-keep', picked[i] === 'keep');
      span.classList.toggle('is-back', picked[i] === 'back');
      span.classList.toggle('is-on', current === i);
    });
    lock.classList.toggle('is-on', current === 'cite');

    const onEdit = typeof current === 'number';
    const which = el.querySelector('[data-which]'), why = el.querySelector('[data-why]');
    if (onEdit) {
      which.textContent = `Change ${current + 1} of ${EDITS.length}`;
      why.innerHTML = EDITS[current].why;
    } else if (current === 'cite') {
      which.textContent = 'The citation';
      why.textContent = LOCKED;
    } else {
      which.textContent = 'All done';
      why.textContent = 'That’s the paragraph you’d hand in.';
    }
    btn('keep').hidden = btn('back').hidden = !onEdit;
    btn('again').hidden = current !== null;
    ['keep', 'back'].forEach(p => btn(p).setAttribute('aria-pressed', String(onEdit && picked[current] === p)));

    const kept = picked.filter(p => p === 'keep').length;
    const left = picked.filter(p => p === null).length;
    el.querySelector('[data-count]').textContent = `${EDITS.length} changes, you kept ${kept}${left ? ' so far' : ''}`;
  }

  function choose(pick) {
    const had = el.contains(document.activeElement);
    if (pick === 'again') {
      picked = EDITS.map(() => null);
      current = 0;
    } else {
      picked[current] = pick;
      const next = [...picked.keys()].map(k => (current + 1 + k) % EDITS.length).find(k => picked[k] === null);
      current = next ?? null;
    }
    draw();
    if (had) (current === null ? btn('again') : btn('keep')).focus({ preventScroll: true });
  }

  const open = to => { current = to; draw(); };
  const onKey = to => e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(to); } };
  edits.forEach((span, i) => { span.addEventListener('click', () => open(i)); span.addEventListener('keydown', onKey(i)); });
  lock.addEventListener('click', () => open('cite'));
  lock.addEventListener('keydown', onKey('cite'));
  ['keep', 'back', 'again'].forEach(p => btn(p).addEventListener('click', () => choose(p)));
  draw();
}

// Panels pin while the next one slides over. A tall one pins by its bottom edge,
// so nothing in it is covered before you've seen it.
function initPins() {
  const panels = [...document.querySelectorAll('.lym-chs > .ch')];
  const pin = () => panels.forEach(ch => ch.style.setProperty('--pin', `${Math.min(0, window.innerHeight - ch.offsetHeight)}px`));
  const observer = new ResizeObserver(pin);
  panels.forEach(ch => observer.observe(ch));
  window.addEventListener('resize', pin);
  window.addEventListener('routechange', () => {
    observer.disconnect();
    window.removeEventListener('resize', pin);
  }, { once: true });
}

// ── The page ────────────────────────────────────────────────────────────────

const arrow = '<i class="ph ph-arrow-right" aria-hidden="true"></i>';

const RESULTS = [['92.4%', 'CSC 301'], ['74.3%', 'CSC 309'], ['45.2%', 'CSC 323']];

export function render() {
  return `
    <article class="lym" aria-label="Lymora">
      <header class="lym-head">
        <img class="lym-head__art" src="/assets/images/lymora/lymora.webp" alt="Lymora" width="1600" height="900" fetchpriority="high">
        <div class="container">
          <h1 class="sv-title">Your semester doesn&rsquo;t have to be this hard.</h1>
          <p class="sv-lead">Lymora is my company. I started it in January 2024, and we build for Nigerian students. Most of what&rsquo;s out there was made for somebody else&rsquo;s students, so we start from papers that came out of our own departments.</p>
        </div>
      </header>

      <div class="lym-chs">
        <section class="ch ch--learn">
          <div class="ch-in ch-in--rich">
            <div class="ch-text">
              <h2 class="ch-title">Lymora Learn</h2>
              <p class="ch-lead">Lecturers repeat themselves. Somebody should be keeping count.</p>
              <p class="ch-more">So we do. Course reps send in the real past papers and the lecturer&rsquo;s own notes. Learn works out what that examiner keeps asking, ranks every topic high, medium or low, and builds the notes, flash cards and practice questions around it.</p>
              <p class="ch-more">31 of the 33 students we asked told us our topics were on their paper.</p>
              <a class="ch-link lym-go" href="${SITE}" target="_blank" rel="noopener">Go to Lymora ${arrow}</a>
            </div>
            <div class="ch-try">
              ${papers()}
              <p class="ch-note">I made this course up so you can see how it thinks. The real ones come from real papers. High means a topic came out in 4 or more of the last 5 exams, medium 2 or 3, low once or never.</p>
            </div>
          </div>
        </section>

        <section class="ch ch--res" aria-labelledby="lym-res">
          <div class="ch-in ch-in--res">
            <h2 class="res-title" id="lym-res">We post the misses too.</h2>
            <ol class="res">
              ${RESULTS.map(([pct, course]) => `<li><b>${pct}</b><span>${course}</span></li>`).join('')}
            </ol>
            <p class="res-more">That&rsquo;s how much of the real exam paper was already in what we gave them. The average across ten courses is about 85%. CSC 323 is up there because that examiner threw the pattern out, and a list with only good numbers on it tells you nothing.</p>
          </div>
        </section>

        <section class="ch ch--verify">
          <div class="ch-in ch-in--rich">
            <div class="ch-text">
              <p class="lym-soon">In the works</p>
              <h2 class="ch-title">Lymora Verify</h2>
              <p class="ch-lead">Your project came back again. Nobody said what was wrong with it.</p>
              <p class="ch-more">Supervisors send projects back over structure, formatting and referencing long before they get to the findings, and most students here have never had an editor. Verify will be that editor. You&rsquo;ll upload the project, it will mark what&rsquo;s weak, and you&rsquo;ll get it back with every change showing, so you choose what stays. Your data, your quotes and your citations stay exactly as you wrote them.</p>
            </div>
            <div class="ch-try">
              ${verify()}
              <p class="ch-note">I wrote this one badly on purpose.</p>
            </div>
          </div>
        </section>
      </div>

      <section class="lym-us container" aria-label="The company">
        <p>200+ students.</p>
        <p>₦650k+ earned.</p>
        <p>About nine of us.</p>
        <div>
          <p>Engineers, designers and operations people, and everybody does more than one job.</p>
          <p>No investors. Lymora earns some of its keep, and my freelance work pays for the rest.</p>
        </div>
      </section>

      <section class="lym-next container">
        <h2 class="sv-h2">Where it&rsquo;s going</h2>
        <p>The plan is to walk with a student from first week to graduation. The exam came first because it hurts every semester. The project comes next.</p>
        <div>
          <a class="ch-link" href="${SITE}" target="_blank" rel="noopener">lymoralabs.com ${arrow}</a>
          <a class="ch-link ch-link--line" href="/contact">Talk to me about Lymora</a>
        </div>
      </section>
    </article>`;
}

export function init() {
  initPapers();
  initVerify();
  initPins();
}
