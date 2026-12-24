/**
 * templates.js: The website templates.
 *
 * brand: how the made-up business name appears in the file, and what replaces it
 * when a visitor types their own (see utils/rename.js). Longest names come first.
 * Templates without a brand can't be renamed.
 */

const S = '/assets/images/services';
const T = '/assets/images/templates';

export const TEMPLATES_DATA = [
  {
    slug: 'hotel-auralis',
    name: 'Auralis',
    business: 'Auralis Lagos',
    kind: 'Hotel',
    niche: 'Luxury Hotel',
    description: 'One address and big pictures. The Book button stays on the screen the whole way down.',
    desk: `${S}/hotel.webp`,
    phone: `${S}/hotel-phone.webp`,
    paper: '#d9cfb8',
    ink: '#12201f',
    brand: [['Auralis Lagos', 'name'], ['AURALIS', 'upper'], ['auralis.ng', 'domain'], ['Auralis', 'name']],
  },
  {
    slug: 'hotel-maison-eko',
    name: 'Maison Eko',
    business: 'Maison Eko Collection',
    kind: 'Hotel group',
    niche: 'Boutique Hotel',
    description: 'Three houses under one name. The name does most of the talking, so I made it huge.',
    desk: `${T}/maison.webp`,
    phone: `${T}/maison-phone.webp`,
    phoneAt: 'bottom', // the name sits at the foot of this one
    paper: '#7c3218',
    ink: '#fff',
    brand: [['maisoneko.com', 'domain'], ['Maison Eko', 'name'], ['Maison', 'first'], ['Eko', 'rest']],
  },
  {
    slug: 'law-firm',
    name: 'Adamasingba & Co',
    business: 'Adamasingba & Co',
    kind: 'Law firm',
    niche: 'Law Firm',
    description: 'Calm, white, lots of space. People looking for a lawyer are stressed already.',
    desk: `${T}/law.webp`,
    phone: `${T}/law-phone.webp`,
    paper: '#6d0b0b',
    ink: '#fff',
    brand: [['Funke Adamasingba', 'keep'], ['adamasingba.law', 'domain'], ['Adamasingba & Co', 'name'], ['Adamasingba', 'name'], ['A&C', 'initials']],
  },
  {
    slug: 'dental',
    name: 'Smile&Co',
    business: 'Smile&Co Dental',
    kind: 'Dentist',
    niche: 'Dental Practice',
    description: 'The prices are on the page. Nobody enjoys calling a dentist just to ask what it costs.',
    desk: `${T}/dental.webp`,
    phone: `${T}/dental-phone.webp`,
    paper: '#e8d3cb',
    ink: '#2b0f0b',
    brand: [['Smile&Co Dental', 'name'], ['smileco.ng', 'domain'], ['Smile&Co', 'name']],
  },
  {
    slug: 'school',
    name: 'Greenfield',
    business: 'Greenfield International',
    kind: 'School',
    niche: 'Private School',
    description: 'The admissions deadline runs across the top, because that\'s what parents came to check.',
    desk: `${S}/school.webp`,
    phone: `${S}/school-phone.webp`,
    paper: '#c8102e',
    ink: '#fff',
    brand: [['Greenfield International School', 'name'], ['Greenfield International', 'name'], ['greenfield.edu.ng', 'domain'], ['Greenfield', 'name'], ['GFI', 'initials']],
  },
  {
    slug: 'real-estate',
    name: 'Slatecourt',
    business: 'Slatecourt',
    kind: 'Property',
    niche: 'Real Estate',
    description: 'Every listing shows its price, so the people who message you are already serious.',
    desk: `${S}/property.webp`,
    phone: `${S}/property-phone.webp`,
    paper: '#dff58a',
    ink: '#101a05',
    brand: [['Slatecourt Realty', 'name'], ['slatecourt.ng', 'domain'], ['Slatecourt', 'name']],
  },
  {
    slug: 'medical-lab',
    name: 'Nova Labs',
    business: 'Nova Labs & Diagnosis',
    kind: 'Medical lab',
    niche: 'Medical Laboratory',
    description: 'Every test says how long the result takes. You book on WhatsApp in under a minute.',
    desk: `${T}/lab.webp`,
    phone: `${T}/lab-phone.webp`,
    paper: '#cfe2f3',
    ink: '#0d1f33',
    brand: null,
  },
];
