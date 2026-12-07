#!/usr/bin/env node
// Builds the link-in-bio page from src/links.json.
//   node build.mjs
// Outputs:
//   index.html                    standalone static page (deploy anywhere)
//   cms/vintagetub-links-cms.html  self-contained snippet for a Magento CMS page
// No dependencies; requires Node 18+.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(root, p), 'utf8');

const data = JSON.parse(read('src/links.json'));
const css = read('src/links.css');
const js = read('src/links.js');

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Inline an SVG from icons/, stripping the XML noise and Tabler's class names.
const iconCache = new Map();
function icon(name) {
  if (!iconCache.has(name)) {
    const svg = read(`icons/${name}.svg`)
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s*class="[^"]*"/, '')
      .replace(/\s*width="24"\s*height="24"/, '')
      .replace(/<svg/, '<svg aria-hidden="true" focusable="false"')
      .replace(/\s+/g, ' ')
      .replace(/> </g, '><')
      .replace(/<(\w+)([^<>]*?)\s*\/>/g, '<$1$2></$1>')
      .trim();
    iconCache.set(name, svg);
  }
  return iconCache.get(name);
}

const warnings = [];
const isPlaceholder = (url) => /TODO_/.test(url);

function renderButton(item) {
  let lead = '';
  if (item.thumb) {
    lead = `<img class="vtb-links__thumb" src="${esc(item.thumb)}" alt="" width="44" height="44" loading="lazy" decoding="async">`;
  } else if (item.icon) {
    lead = `<span class="vtb-links__icon">${icon(item.icon)}</span>`;
  }
  return `<li><a class="vtb-links__btn" href="${esc(item.url)}">${lead}<span>${esc(item.label)}</span></a></li>`;
}

function renderCarousel(section, idx) {
  const id = `vtb-carousel-${idx}`;
  const cards = section.items
    .map(
      (item) =>
        `<li class="vtb-links__slide"><a class="vtb-links__card" href="${esc(item.url)}">` +
        `<img src="${esc(item.thumb)}" alt="${esc(item.thumbAlt || '')}" width="300" height="300" loading="lazy" decoding="async">` +
        `<span>${esc(item.label)}</span></a></li>`
    )
    .join('\n        ');
  return `<div class="vtb-links__carousel">
      <button type="button" class="vtb-links__arrow vtb-links__arrow--prev" aria-controls="${id}" aria-label="Previous looks">${icon('chevron-left')}</button>
      <ul class="vtb-links__track" id="${id}">
        ${cards}
      </ul>
      <button type="button" class="vtb-links__arrow vtb-links__arrow--next" aria-controls="${id}" aria-label="Next looks">${icon('chevron-right')}</button>
    </div>`;
}

function renderSection(section, idx) {
  const headingId = `vtb-sec-${idx}`;
  const body =
    section.type === 'carousel'
      ? renderCarousel(section, idx)
      : `<ul class="vtb-links__list">\n      ${section.items.map(renderButton).join('\n      ')}\n    </ul>`;
  return `<section class="vtb-links__section" aria-labelledby="${headingId}">
    <h2 class="vtb-links__heading" id="${headingId}">${esc(section.title)}</h2>
    ${body}
  </section>`;
}

// Social icons:
//   'svg' -> Font Awesome 6 Free SVGs in icons/fa/, inlined (standalone page). No icon font
//            or CDN request; the SVGs are CC BY 4.0, so the output keeps a credit comment.
//   'fa5' -> Font Awesome 5 Pro classes that vintagetub.com's theme already loads (CMS snippet).
//            FA5 has no X logo, so an entry with fa5: null uses its SVG there too.
const FA_CREDIT =
  '<!-- Social icons: Font Awesome Free 6.7.2 by @fontawesome, https://fontawesome.com, CC BY 4.0 -->';

const socials = data.socials.filter((s) => {
  if (!isPlaceholder(s.url)) return true;
  warnings.push(`Social "${s.name}" still has a placeholder URL (${s.url}); it is left out of the output until you fill it in.`);
  return false;
});

function socialIcon(s, iconSet) {
  if (iconSet === 'fa5' && s.fa5) return `<i class="${esc(s.fa5)}" aria-hidden="true"></i>`;
  if (s.svg) return icon(s.svg);
  warnings.push(`Social "${s.name}" has no icon for the ${iconSet === 'fa5' ? 'CMS snippet' : 'standalone page'}.`);
  return esc(s.name);
}

function renderSocials(iconSet) {
  const icons = socials.map((s) => socialIcon(s, iconSet));
  const items = socials.map((s, i) => {
    const external = !s.url.startsWith('mailto:');
    const rel = external ? ' target="_blank" rel="noopener"' : '';
    const label = external ? `${s.name} (opens in new tab)` : s.name;
    return `<li><a href="${esc(s.url)}"${rel} aria-label="${esc(label)}" title="${esc(s.name)}">${icons[i]}</a></li>`;
  });
  const usesFa = socials.some((s, i) => icons[i].startsWith('<svg') && s.svg.startsWith('fa/'));
  const credit = usesFa ? `${FA_CREDIT}\n    ` : '';
  return `<ul class="vtb-links__socials" aria-label="Follow us">\n    ${credit}${items.join('\n    ')}\n  </ul>`;
}

function renderBody(iconSet) {
  const p = data.profile;
  const year = new Date().getFullYear();
  return `<main class="vtb-links">
  <header>
    <img class="vtb-links__avatar" src="${esc(p.avatar)}" alt="${esc(p.avatarAlt)}" width="96" height="96" fetchpriority="high">
    <h1 class="vtb-links__name">${esc(p.name)}</h1>
    <p class="vtb-links__tagline">${esc(p.tagline)}</p>
  </header>
  ${data.sections.map(renderSection).join('\n  ')}
  ${renderSocials(iconSet)}
  <p class="vtb-links__footer">&copy; <span data-vtb-year>${year}</span> Vintage Tub &amp; Bath</p>
</main>`;
}

// Missing thumbnails are allowed (button renders without one) but worth flagging.
data.sections.forEach((s) =>
  s.items.forEach((i) => {
    if ('thumb' in i && !i.thumb) warnings.push(`"${i.label}" has no thumbnail image.`);
    if (isPlaceholder(i.url)) warnings.push(`"${i.label}" has a placeholder URL.`);
  })
);

const body = renderBody('svg');
const cmsSource = renderBody('fa5');
const pg = data.page;

// Page-only chrome for the standalone version: grey backdrop and card on wide screens.
const pageCss = `html,body{margin:0;padding:0}
body{background:#ffffff}
@media (min-width:640px){
  body{background:#e0e0e0;padding:32px 16px}
  .vtb-links{border-radius:24px;box-shadow:0 2px 16px rgba(0,0,0,.08)}
}`;

const standalone = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(pg.title)}</title>
<meta name="description" content="${esc(pg.description)}">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(pg.title)}">
<meta property="og:description" content="${esc(pg.description)}">
<meta property="og:image" content="${esc(pg.ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${esc(pg.favicon)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Karla:wght@400;500;700&display=swap" rel="stylesheet">
<style>
${pageCss}
${css}
</style>
</head>
<body>
${body}
<script>
${js}
</script>
</body>
</html>
`;

// Magento parses CMS/Page Builder content with PHP's HTML4 parser, so the CMS
// version avoids HTML5 layout elements (and the theme already has its own <main>).
// It also has no leading HTML comment; build notes live in README.md instead.
const cmsReplacements = [
  ['<main class="vtb-links">', '<div class="vtb-links">'],
  ['</main>', '</div>'],
  ['<header>', '<div class="vtb-links__header">'],
  ['</header>', '</div>'],
  [/<section class="vtb-links__section"/g, '<div role="region" class="vtb-links__section"'],
  [/<\/section>/g, '</div>'],
  // Images kept in this repo (src="images/...") need a full URL in the CMS snippet.
  [/src="images\//g, `src="${pg.assetBase || ''}images/`],
];
const cmsBody = cmsReplacements.reduce((html, [from, to]) => html.replace(from, to), cmsSource);
if (!pg.assetBase && /src="images\//.test(cmsSource)) {
  warnings.push('page.assetBase is not set, so repo images in the CMS snippet use relative paths.');
}

const cmsSnippet = `<div class="vtb-links-cms">
<style>
${css}
</style>
${cmsBody}
<script>
${js}
</script>
</div>
`;

writeFileSync(join(root, 'index.html'), standalone);
mkdirSync(join(root, 'cms'), { recursive: true });
writeFileSync(join(root, 'cms/vintagetub-links-cms.html'), cmsSnippet);

console.log('Wrote index.html and cms/vintagetub-links-cms.html');
if (warnings.length) {
  console.log('\nWarnings:');
  [...new Set(warnings)].forEach((w) => console.log('  - ' + w));
}
