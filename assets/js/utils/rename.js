/**
 * rename.js: Puts a visitor's business name into a template, live.
 * Templates are same-origin iframes, so their text can be swapped in place.
 * The first call remembers the original text, which makes every later one clean.
 */

const KEY = 'template-name';
const originals = new WeakMap();

/** The last name typed, so it follows the visitor from the list to a full preview. */
export const savedName = () => { try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; } };
export const saveName = name => { try { sessionStorage.setItem(KEY, name); } catch { /* private mode */ } };

export const slugify = name => name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');

const words = name => name.trim().split(/\s+/);
const RULES = {
  keep: (_, found) => found,
  name: name => name,
  upper: name => name.toUpperCase(),
  initials: name => words(name).filter(w => /[a-z0-9]/i.test(w)).slice(0, 3).map(w => w[0].toUpperCase()).join(''),
  first: name => words(name).slice(0, Math.ceil(words(name).length / 2)).join(' '),
  rest: name => words(name).slice(Math.ceil(words(name).length / 2)).join(' '),
  domain: (name, found) => (slugify(name) || 'yourname') + found.slice(found.indexOf('.')),
};

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function collect(doc, pattern) {
  if (originals.has(doc)) return originals.get(doc);
  const nodes = [];
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.parentElement.closest('script, style') && node.textContent.match(pattern)) nodes.push([node, node.textContent]);
  }
  originals.set(doc, nodes);
  return nodes;
}

/** How wide a logo may get before it pushes into whatever shares its row. */
function roomFor(logo, page) {
  const row = logo.parentElement;
  const others = [...row.children].filter(el => el !== logo && el.getClientRects().length);
  const sameRow = row.matches('nav') ? others : [];
  const style = row.ownerDocument.defaultView.getComputedStyle(row);
  const inner = (row.clientWidth || page) - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  return inner - sameRow.reduce((sum, el) => sum + el.scrollWidth + 20, 0);
}

/** Long names get smaller type wherever the template gave the name one line. */
function fit(doc) {
  const page = doc.documentElement.clientWidth;
  const range = doc.createRange();
  doc.querySelectorAll('.nav-logo, .logo, .hero-wordmark, .hero h1, .footer-watermark').forEach(el => {
    const logo = el.matches('.nav-logo, .logo');
    el.style.fontSize = el.style.maxWidth = '';
    el.style.whiteSpace = el.matches('h1') ? '' : 'nowrap';
    const limit = logo ? roomFor(el, page) : el.matches('h1') ? el.clientWidth : page * 0.94;
    const smallest = logo ? 13 : 24;
    let size = parseFloat(doc.defaultView.getComputedStyle(el).fontSize);
    range.selectNodeContents(el);
    const tooWide = () => range.getBoundingClientRect().width > limit + 1;
    while (size > smallest && tooWide()) {
      size = Math.max(smallest, size * 0.94);
      el.style.fontSize = `${size}px`;
    }
    // still too long at the smallest readable size: two lines
    if (logo && tooWide()) { el.style.whiteSpace = 'normal'; el.style.maxWidth = `${limit}px`; }
  });
}

/** Swap every form of the template's own name for `name`. An empty name puts it back. */
export function rename(doc, brand, name) {
  if (!doc?.body || !brand) return;
  const rules = Object.fromEntries(brand);
  const pattern = new RegExp(brand.map(([found]) => escape(found)).join('|'), 'g');
  const typed = name.trim();
  collect(doc, pattern).forEach(([node, text]) => {
    node.textContent = typed ? text.replace(pattern, found => RULES[rules[found]](typed, found)) : text;
  });
  fit(doc);
}

/** A WhatsApp message that says which template, and for whom. */
export function askFor(tpl, name) {
  const number = window.WHATSAPP_NUMBER;
  if (!number) return '/contact';
  const text = `Hi Michael, I like your ${tpl.kind.toLowerCase()} template.${name.trim() ? ` It's for ${name.trim()}.` : ''}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
