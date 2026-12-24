/**
 * design-wall.js: Michael's design work, hung edge to edge.
 * Used on the home and projects pages. Each piece opens its design study.
 */

const D = '/assets/images/projects/work/design';

const PIECES = [
  { img: 'finals',            slug: 'soccer-flyers',   title: 'Finals!',        note: 'Matchday poster, CSC FC',  h: 1125 },
  { img: 'superior-tote',     slug: 'fitness-brand',   title: 'Superior',       note: 'Fitness brand identity',   h: 900 },
  { img: 'superior-capsules', slug: 'fitness-brand',   title: 'Superior',       note: 'Packaging',                h: 900 },
  { img: 'matchday',          slug: 'soccer-flyers',   title: 'Matchday',       note: 'Matchday poster, CSC FC',  h: 1125 },
  { img: 'vibes-house',       slug: 'vibehouse-brand', title: 'Vibes House',    note: 'Billboard',                h: 1125 },
  { img: 'cybercyn',          slug: 'cybercyn-brand',  title: 'CyberCyn',       note: 'Flyer and brand',          h: 900 },
];

export function designWall() {
  return `
    <div class="wall">
      ${PIECES.map(p => `
        <a class="wall__piece" href="/designs/${p.slug}">
          <img src="${D}/${p.img}.webp" alt="${p.title}, ${p.note.toLowerCase()}" loading="lazy" width="900" height="${p.h}">
          <span class="wall__cap"><b>${p.title}</b> ${p.note}</span>
        </a>`).join('')}
    </div>`;
}
