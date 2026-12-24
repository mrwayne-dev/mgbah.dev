/**
 * card.js: Where the QR code on my business card lands (mgbah.dev/C).
 * For somebody holding the card, on a phone: who I am, then save, message, book or look.
 * Not in the menu, and marked noindex.
 */

const BAT = 'M162.13 85.15C148.89 85.15 141.72 66.98 139.10 56.46C137.67 62.97 136.23 69.47 134.80 75.98C132.58 86.04 127.52 84.47 120.82 80.01C80.54 53.26 40.27 26.51 0.00 -0.24C21.69 61.88 54.23 129.20 101.34 176.45C91.35 158.15 65.61 111.88 66.21 92.00C66.48 83.19 70.94 81.33 78.63 84.25C119.05 99.60 162.13 187.63 162.13 232.00C162.13 187.63 205.21 99.60 245.63 84.25C253.32 81.33 257.78 83.19 258.04 92.00C258.65 111.88 232.91 158.15 222.92 176.45C270.03 129.20 302.57 61.88 324.26 -0.24C283.99 26.51 243.71 53.26 203.44 80.01C196.73 84.47 191.68 86.04 189.46 75.98C188.02 69.47 186.59 62.97 185.16 56.46C182.54 66.98 175.37 85.15 162.13 85.15Z';

export function render() {
  return `
    <article class="card-page container" aria-label="My card">
      <header>
        <svg class="card-page__bat" viewBox="0 -0.24 324.26 232.24" aria-hidden="true"><path fill="currentColor" d="${BAT}"/></svg>
        <h1 class="card-page__hi">Good to meet&nbsp;you.</h1>
        <p class="card-page__who">I&rsquo;m Michael. I build websites and the platforms businesses run on, and I run Lymora.</p>
      </header>
      <div class="card-page__do">
        <!-- target, so the router leaves this link alone and the browser opens the file itself -->
        <a class="btn btn-primary" href="/assets/michael-mgbah.vcf" target="_self">Save my contact</a>
        <div class="jobs">
          <a id="card-whatsapp" target="_blank" rel="noopener" hidden>WhatsApp me <i class="ph ph-whatsapp-logo" aria-hidden="true"></i></a>
          <button type="button" data-cal-namespace="30min" data-cal-link="mgbah/30min" data-cal-config='{"theme":"dark"}'>Book 30 minutes <i class="ph ph-calendar-blank" aria-hidden="true"></i></button>
          <a href="/projects">See my work <i class="ph ph-arrow-right" aria-hidden="true"></i></a>
        </div>
      </div>
    </article>`;
}

export function init() {
  const wa = document.getElementById('card-whatsapp');
  if (wa && window.WHATSAPP_NUMBER) {
    wa.href = `https://wa.me/${window.WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi Michael, ')}`;
    wa.hidden = false;
  }
  if (typeof Cal !== 'undefined' && Cal.ns?.['30min']) {
    Cal.ns['30min']('ui', { theme: 'dark', hideEventTypeDetails: false, layout: 'month_view' });
  }
}
