/**
 * starter.js: create-php-starter, told in one-bit pixels.
 * The lines the terminal prints are the ones the tool really prints. The dates
 * and times are from its commits and its npm releases, in Lagos time.
 */

export const css = 'starter';
export const cta = { href: 'https://www.npmjs.com/package/create-php-starter', label: 'See it on npm' };

const INK = '#0c1c52';

// ── Pixels ──────────────────────────────────────────────────────────────────

/** Turn rows of characters into squares. '#' is ink, '.' is white, space is nothing. */
const px = (rows, cls = '') => {
  const w = Math.max(...rows.map(r => r.length)); let ink = '', white = '';
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { if (r[x] === '#') ink += `M${x} ${y}h1v1h-1z`; else if (r[x] === '.') white += `M${x} ${y}h1v1h-1z`; } });
  return `<svg class="px ${cls}" viewBox="0 0 ${w} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true"><path d="${white}" fill="#fff"/><path d="${ink}" fill="currentColor"/></svg>`;
};

const FOLDER = [
  '  #####         ',
  ' #.....#        ',
  '#.......####### ',
  '#..............#',
  '################',
  '#..............#',
  '#..............#',
  '#..............#',
  '#..............#',
  '#..............#',
  '#..............#',
  '#..............#',
  ' ############## ',
];
const FILE = [
  '#########  ',
  '#.......## ',
  '#.......#.#',
  '#.......###',
  '#.........#',
  '#..#####..#',
  '#.........#',
  '#..#####..#',
  '#.........#',
  '#..###....#',
  '#.........#',
  '#.........#',
  '###########',
];
// A small round fruit bat, mid flap.
const BAT_UP = [
  '##                    ##',
  '####                ####',
  '######   #    #   ######',
  ' #######.##  ##.####### ',
  '  #####################  ',
  '   ######.#####.######   ',
  '    ################    ',
  '      ############      ',
  '        ########        ',
  '          ####          ',
];
const BAT_DOWN = [
  '         #    #         ',
  '         ##  ##         ',
  '      ############      ',
  '   ######.####.######   ',
  '  ####################  ',
  ' ###################### ',
  '#######  ######  #######',
  '####      ####      ####',
  '##                    ##',
  '#                      #',
];
const bat = cls => `<div class="art bat ${cls}" aria-hidden="true">${px(BAT_UP, 'a')}${px(BAT_DOWN, 'b')}</div>`;

// ── Words the slides are built from ─────────────────────────────────────────

const CHORES = ['mkdir config', 'mkdir public', 'mkdir includes', 'mkdir uploads', 'touch .env', 'touch .env.example', 'touch .htaccess', 'touch .gitignore', 'touch config/db.php', 'touch config/env.php', 'touch index.php', 'mkdir assets/css', 'mkdir assets/js'];
const PROJECTS = ['shop', 'shop-v2', 'client-site', 'client-site-new', 'portfolio', 'api', 'api-final', 'school', 'thing'];
const wall = Array.from({ length: 190 }, (_, i) => {
  const p = PROJECTS[(i / CHORES.length | 0) % PROJECTS.length];
  return i % (CHORES.length + 1) === 0 ? `<b>cd ~/${p}</b>` : `<span>${CHORES[i % CHORES.length]}</span>`;
}).join('');

const DAY = [
  ['04:08', 'First commit'],
  ['12:35', 'v1.0.0 on npm'],
  ['15:03', 'v1.1.0'],
  ['15:39', 'v1.1.1'],
  ['21:01', 'v1.1.2'],
];

const RUNS = {
  php: {
    cmd: 'npx create-php-starter shop --mode=php --stack=mvc',
    say: ['Creating project: shop ...', 'On it, Master Wayne'],
    tree: ['app/Controllers/BaseController.php', 'app/Models/BaseModel.php', 'config/env.php', 'includes/helpers.php', 'public/index.php', 'routes/web.php', '.env', '.htaccess'],
    done: 'The Batcave is at your disposal.',
  },
  laravel: {
    cmd: 'npx create-php-starter api --mode=laravel --stack=api',
    say: ['Interrogating composer', 'Alfred is on it, sir'],
    tree: ['app/Models/User.php', 'config/sanctum.php', 'database/migrations/', 'routes/api.php', 'tests/Pest.php', 'docker-compose.yml', '.github/workflows/', '.env'],
    done: 'Master Wayne, your project awaits.',
  },
};

// ── The story ───────────────────────────────────────────────────────────────

export const slides = [
  {
    id: 'cover', ink: INK,
    html: `
      <div class="art heap" aria-hidden="true">${Array.from({ length: 84 }, (_, i) => `<i style="--i:${(i * 29) % 84}">${px(FOLDER)}</i>`).join('')}</div>
      ${bat('bat--one')}
      <div class="copy">
        <h1>create-<wbr>php-<wbr>starter<span class="cur"></span></h1>
        <p>I got tired of making the same folders.</p>
      </div>`,
  },
  {
    id: 'wall', ink: INK,
    html: `
      <div class="art chores" aria-hidden="true">${wall}</div>
      <div class="copy win">
        <h2>Every project started with me typing this.</h2>
        <p>Same folders, same .env, same .htaccess. An hour later I'd have a very organised nothing.</p>
      </div>`,
  },
  {
    id: 'day', ink: '#fff',
    html: `
      <ol class="art day">${DAY.map(([t, what], i) => `<li style="--i:${i}"><time>${t}</time><span>${what}</span></li>`).join('')}</ol>
      <div class="copy">
        <h2>So one Saturday, I typed it for the last time.</h2>
        <p>4 April. I started before the sun did, had it on npm by lunch, and released it four times before bed.</p>
      </div>`,
  },
  {
    id: 'run', ink: INK, wait: true,
    html: `
      <div class="copy">
        <h2>Now it's one line.</h2>
        <p>Pick one and watch.</p>
        <div class="picks" data-interactive role="group" aria-label="Kind of project">
          <button type="button" data-run="php">Plain PHP</button>
          <button type="button" data-run="laravel">Laravel</button>
        </div>
      </div>
      <div class="art term"><div class="term__bar">Terminal</div><pre aria-live="polite"></pre></div>`,
    init(el, { still, signal }) {
      const out = el.querySelector('pre'), btns = [...el.querySelectorAll('[data-run]')];
      let job = 0; signal.addEventListener('abort', () => { job++; });
      const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));
      async function run(kind) {
        const me = ++job, r = RUNS[kind];
        btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.run === kind)));
        out.textContent = '$ ';
        for (const c of r.cmd) { if (me !== job) return; out.textContent += c; await wait(18); }
        out.textContent += '\n\n';
        for (const s of r.say) { await wait(380); if (me !== job) return; out.textContent += `  ${s}\n`; }
        out.textContent += '\n';
        for (const f of r.tree) { await wait(110); if (me !== job) return; out.textContent += `  + ${f}\n`; }
        await wait(300); if (me !== job) return;
        out.textContent += `\n  ${r.done}\n`;
      }
      btns.forEach(b => b.addEventListener('click', () => run(b.dataset.run)));
      el.addEventListener('slide:show', () => run('php'));
    },
  },
  {
    id: 'real', ink: INK,
    html: `
      <figure class="art shell shell--desk"><div class="term__bar">kemi-shop</div><video data-desktop muted loop playsinline preload="none" poster="/assets/images/projects/work/starter-app.webp" aria-label="A recording of the real tool asking its questions, building the project and counting 40 files"><source src="/assets/video/starter-desktop.mp4" type="video/mp4"></video></figure>
      <figure class="art shell shell--phone"><div class="term__bar">kemi-shop</div><video data-phone muted loop playsinline preload="none" poster="/assets/images/projects/work/starter-app-phone.webp" aria-label="A recording of the real tool asking its questions, building the project and counting 40 files"><source src="/assets/video/starter-phone.mp4" type="video/mp4"></video></figure>
      <div class="copy">
        <h2>Nobody remembers the options, so it asks.</h2>
        <p>This is the real thing running. I said yes to logins and a contact form, and it handed me 40 files.</p>
      </div>`,
  },
  {
    id: 'patch', ink: '#fff',
    html: `
      <ol class="art vers"><li><b>2.0.0</b><time>12:42</time></li><li><b>2.0.1</b><time>13:20</time></li><li><b>2.0.2</b><time>13:48</time></li></ol>
      <div class="copy">
        <h2>Then I taught it Laravel, and spent lunch apologising.</h2>
        <p>Version 2 went out at 12:42. The fix went out at 13:20. The fix for the fix went out at 13:48. There were more ways to combine the options than I had tried.</p>
      </div>`,
  },
  {
    id: 'joker', ink: INK,
    html: `
      <div class="art dust" aria-hidden="true">${Array.from({ length: 15 }, (_, i) => `<i style="--i:${i};--left:${[100, 35, 100, 70, 0, 60, 100, 100, 40, 100, 100, 75, 100, 50, 85][i]}%">${px(i % 3 ? FOLDER : FILE)}</i>`).join('')}</div>
      <div class="art dialog" aria-hidden="true"><b>Error</b><p>The Joker has interfered. Scaffold aborted.</p><span>OK</span></div>
      <div class="copy">
        <h2>If it dies halfway, it takes its mess with it.</h2>
        <p>A half-built project is worse than none, so it sweeps up everything it made. And if you're the careful type, a dry run shows you the lot first.</p>
      </div>`,
  },
  {
    id: 'end', ink: '#fff',
    html: `
      ${bat('bat--two')}${bat('bat--three')}
      <div class="copy">
        <h2>19 files in about a second and a half.</h2>
        <button type="button" class="copyline" data-interactive><code>npx create-php-starter my-app</code><span>Copy</span></button>
        {{links}}
        <p class="st-built">Node.js, Inquirer, GitHub Actions, and one bat.</p>
      </div>`,
    init(el) {
      const b = el.querySelector('.copyline'), s = b.querySelector('span');
      b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText('npx create-php-starter my-app'); s.textContent = 'Copied'; }
        catch { getSelection().selectAllChildren(b.querySelector('code')); s.textContent = 'Selected'; }
        setTimeout(() => { s.textContent = 'Copy'; }, 1800);
      });
    },
  },
];
