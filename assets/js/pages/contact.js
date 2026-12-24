/**
 * contact.js: Contact page
 * The form is a letter: fill the gaps and send it, by email or on WhatsApp.
 * Under it, the other three ways to reach me and where else I am.
 */

import { showToast } from '../components/toast.js';

const EMAIL = 'michael@mgbah.dev';
const NEEDS = ['a website', 'a platform', 'a brand or a flyer', 'a video', 'something else'];

const isValidEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const escape = text => { const s = document.createElement('span'); s.textContent = text; return s.innerHTML; };

const SOCIAL = [
  ['X', '@_mgbah', 'https://x.com/_mgbah'],
  ['Instagram', '@_mgbah', 'https://www.instagram.com/_mgbah/'],
  ['GitHub', 'mrwayne-dev', 'https://github.com/mrwayne-dev'],
];

export function render() {
  return `
    <article class="ct" aria-label="Contact">
      <header class="sv-head container">
        <h1 class="sv-title">Tell me about&nbsp;it.</h1>
        <p class="sv-lead">What you want built, what&rsquo;s broken, or the thing you&rsquo;ve been putting off since January.</p>
        <p class="ct-now"><span aria-hidden="true"></span>Available for new projects. <em data-clock></em></p>
      </header>

      <section class="letter" id="contact-form-section" aria-label="Write to me">
        <form id="contact-form" class="letter__in" novalidate>
          <p>Hi Michael,</p>
          <p>
            I&rsquo;m <input class="gap" type="text" id="contact-name" name="name" placeholder="your name" aria-label="Your name" autocomplete="name" maxlength="60" spellcheck="false" required>
            and I need <span class="gap-pick"><select class="gap" id="contact-need" aria-label="What you need">${NEEDS.map(n => `<option>${n}</option>`).join('')}</select><i class="ph ph-caret-down" aria-hidden="true"></i></span>.
          </p>
          <textarea class="gap gap--long" id="contact-message" name="message" rows="1" placeholder="Tell it like you&rsquo;d tell a friend." aria-label="Your message" required></textarea>
          <p>Write back to <input class="gap" type="email" id="contact-email" name="email" placeholder="your email" aria-label="Your email address" autocomplete="email" inputmode="email" spellcheck="false" required></p>
          <div class="letter__error" id="form-error" role="alert"></div>
          <div class="letter__send">
            <button type="submit" class="ch-link" id="form-submit">Send it</button>
            <a class="ch-link ch-link--line" id="letter-whatsapp" target="_blank" rel="noopener" hidden>Send it on WhatsApp</a>
          </div>
        </form>
        <div class="letter__in letter__sent" id="contact-success" tabindex="-1" hidden></div>
      </section>

      <section class="ways" aria-label="Other ways to reach me">
        <button type="button" class="way way--call" data-cal-namespace="30min" data-cal-link="mgbah/30min" data-cal-config='{"theme":"dark"}'>
          <b>Book 30 minutes</b><span>Bring the messy version. You don&rsquo;t need a brief to talk to me.</span>
        </button>
        <a class="way way--wa" id="way-whatsapp" target="_blank" rel="noopener" hidden>
          <b>WhatsApp</b><span>For when it&rsquo;s one question, or it&rsquo;s urgent.</span>
        </a>
        <div class="way way--mail">
          <b><a href="mailto:${EMAIL}">${EMAIL}</a></b><span><button type="button" class="way__copy" data-copy>Copy the address</button></span>
        </div>
      </section>

      <section class="ct-else container" aria-label="Where else I am">
        <h2 class="sv-h2">Where else I am</h2>
        <div class="jobs">${SOCIAL.map(([name, handle, href]) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${name}<span>${handle}</span></a>`).join('')}</div>
      </section>
    </article>`;
}

/** My time, and how far that is from the visitor's. Lagos is an hour ahead of UTC all year. */
function clock(el) {
  const now = new Date();
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' });
  const apart = (60 + now.getTimezoneOffset()) / 60, h = Math.abs(apart);
  const gap = `${h % 1 ? h.toFixed(h * 2 % 1 ? 2 : 1) : h} hour${h === 1 ? '' : 's'}`;
  el.textContent = `It's ${time} in Port Harcourt${apart ? `, ${gap} ${apart > 0 ? 'ahead of' : 'behind'} you` : ', same as you'}.`;
}

export function init() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const $ = id => document.getElementById(id);
  const nameEl = $('contact-name'), emailEl = $('contact-email'), messageEl = $('contact-message'), needEl = $('contact-need');
  const submitBtn = $('form-submit'), errorBox = $('form-error'), sent = $('contact-success');
  const leaving = new AbortController();
  window.addEventListener('routechange', () => leaving.abort(), { once: true });

  // The footer has a small message form too. One is enough here.
  const footer = document.getElementById('site-footer');
  footer?.classList.add('is-short');

  const clockEl = document.querySelector('[data-clock]');
  clock(clockEl);
  const tick = setInterval(() => clock(clockEl), 20000);
  leaving.signal.addEventListener('abort', () => { clearInterval(tick); footer?.classList.remove('is-short'); });

  // ── The gaps grow with what's typed in them ──────────────────────────────
  const ruler = document.createElement('span');
  ruler.className = 'gap-ruler'; ruler.setAttribute('aria-hidden', 'true');
  form.append(ruler);
  const fit = () => {
    const room = messageEl.clientWidth;
    [nameEl, emailEl, needEl].forEach(el => {
      ruler.textContent = el.value || el.placeholder;
      const wide = Math.ceil(ruler.getBoundingClientRect().width) + 6;
      el.style.width = `${wide}px`;
      el.style.fontSize = wide > room ? `${Math.max(0.5, room / wide).toFixed(3)}em` : '';   // long ones shrink to fit the line
    });
    messageEl.style.height = 'auto';
    messageEl.style.height = `${messageEl.scrollHeight}px`;
  };

  // ── The same letter, on WhatsApp ─────────────────────────────────────────
  const number = window.WHATSAPP_NUMBER;
  const wa = text => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  const need = () => (needEl.value === 'something else' ? 'something that isn\'t on your list' : needEl.value);
  const letter = () => {
    const who = nameEl.value.trim(), said = messageEl.value.trim();
    return `Hi Michael, ${who ? `I'm ${who} and ` : ''}I need ${need()}.${said ? `\n\n${said}` : ''}`;
  };
  const update = () => { fit(); if (number) $('letter-whatsapp').href = wa(letter()); };
  if (number) {
    $('letter-whatsapp').hidden = false;
    $('way-whatsapp').hidden = false;
    $('way-whatsapp').href = wa('Hi Michael, ');
  }
  form.addEventListener('input', () => { clearError(); update(); });
  window.addEventListener('resize', fit, { signal: leaving.signal });
  document.fonts?.ready.then(fit);
  update();

  // ── Send ─────────────────────────────────────────────────────────────────
  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearError();
    const name = nameEl.value.trim(), email = emailEl.value.trim(), message = messageEl.value.trim();
    if (!name) return showError('Your name is missing.', nameEl);
    if (!message) return showError('The letter is empty. Tell me what you need.', messageEl);
    if (!email) return showError('I need an email address to write back to.', emailEl);
    if (!isValidEmail(email)) return showError('That email address doesn\'t look complete. Check it once more.', emailEl);

    setLoading(true);
    try {
      const response = await fetch('/api/contact.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message: `I need ${need()}.\n\n${message}` }),
      });
      if (!(response.headers.get('content-type') || '').includes('application/json')) throw new Error('Unexpected server response.');
      const data = await response.json();
      if (data.status === 'success') showSent(name, email);
      else showError(data.message || 'It didn\'t send. Try again, or use WhatsApp below.');
    } catch {
      showError('It didn\'t send. Check your connection and try again. Your letter is still here.');
    } finally {
      setLoading(false);
    }
  });

  document.querySelector('[data-copy]').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(EMAIL); b.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(document.querySelector('.way--mail a')); b.textContent = 'Selected, now copy it'; }
    setTimeout(() => { b.textContent = 'Copy the address'; }, 2000);
  });

  if (typeof Cal !== 'undefined' && Cal.ns?.['30min']) {
    Cal.ns['30min']('ui', { theme: 'dark', hideEventTypeDetails: false, layout: 'month_view' });
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.textContent = on ? 'Sending…' : 'Send it';
  }
  function showError(msg, field) {
    errorBox.textContent = msg;
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  }
  function clearError() {
    errorBox.textContent = '';
    [nameEl, emailEl, messageEl].forEach(el => el.removeAttribute('aria-invalid'));
  }
  function showSent(name, email) {
    sent.innerHTML = `<p>Got it, ${escape(name)}.</p><p>I&rsquo;ll write back to ${escape(email)}. A confirmation should already be in your inbox, so check your spam if you don&rsquo;t see it.</p>`;
    form.hidden = true; sent.hidden = false;
    sent.focus({ preventScroll: true });
    sent.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('Your letter is on its way to me.', 'success');
  }
}
