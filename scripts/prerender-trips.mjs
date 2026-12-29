/**
 * Post-build: write per-trip HTML under dist/trips/{id}/ with correct meta + readable body.
 * Templates are the Vite-built trip.html / stories.html / food.html (hashed assets).
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_ORIGIN as ORIGIN, SITE_NAME } from '../js/site.js';
import { tripPageMeta } from '../js/seo.js';
import { bodyHtml, chapterId, chapterNavHtml, diagramHtml, hasEssayLayout, visitHtml } from '../js/chapters.js';
import { tripUrl } from '../js/load-trip.js';
import { sortTrips, tripIsPast, tripCardHtml } from '../js/hub-cards.js';
import {
  heroBackAnchorHtml,
  navDayAnchorsHtml,
  navSectionAnchorsHtml,
  sectionIsVisible,
} from '../js/nav.js';
import {
  elderGuideSectionHtml,
  faqSectionHtml,
  introHtml,
  quickFactsSectionHtml,
  relatedElderSectionHtml,
  tripHeroTitleHtml,
} from '../js/render.js';
import { mobileRelFromMaster, photoHtml, responsivePhotoAttrs } from '../js/photo.js';
const DIST = 'dist';

function esc(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function coverUrl(tripId, coverSrc) {
  if (!coverSrc) return `${ORIGIN}/images/hub-hero.webp`;
  if (/^https?:\/\//.test(coverSrc)) return coverSrc;
  return `${ORIGIN}/trips/${encodeURIComponent(tripId)}/${coverSrc}`;
}

function assetUrl(tripId, rel) {
  if (!rel) return '';
  if (/^https?:\/\//.test(rel)) return rel;
  return `/trips/${encodeURIComponent(tripId)}/${rel}`;
}

function prerenderPhoto(tripId, photo, title = '') {
  if (!photo?.src) return null;
  let srcMobile = photo.srcMobile;
  if (!srcMobile) {
    const derived = mobileRelFromMaster(photo.src);
    if (derived && existsSync(join('trips', tripId, derived))) srcMobile = derived;
  }
  return {
    src: assetUrl(tripId, photo.src),
    srcMobile: srcMobile ? assetUrl(tripId, srcMobile) : undefined,
    alt: photo.alt || title || '',
    credit: photo.credit || '',
    objectPosition: photo.objectPosition,
    objectFit: photo.objectFit,
    aspectRatio: photo.aspectRatio,
  };
}

function prerenderPhotoHtml(tripId, photo, title, opts) {
  const resolved = prerenderPhoto(tripId, photo, title);
  return resolved ? photoHtml(resolved, { ...opts, loaded: true }) : '';
}

function injectHead(html, { title, description, url, image }) {
  let out = html;
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);

  const metas = [
    ['name', 'description', description],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', url],
    ['property', 'og:image', image],
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', SITE_NAME],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image],
  ];

  for (const [attr, key, content] of metas) {
    const re = new RegExp(
      `<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`,
      'i'
    );
    const tag = `<meta ${attr}="${key}" content="${esc(content)}">`;
    if (re.test(out)) out = out.replace(re, tag);
    else out = out.replace('</head>', `    ${tag}\n</head>`);
  }

  const canonical = `<link rel="canonical" href="${esc(url)}">`;
  if (/rel="canonical"/i.test(out)) {
    out = out.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, canonical);
  } else {
    out = out.replace('</head>', `    ${canonical}\n</head>`);
  }

  return out;
}

function overviewRows(overview) {
  return (overview || [])
    .map((r, i) => {
      const tone = i % 2 === 0 ? 'overview-day--a' : 'overview-day--b';
      const transport = esc(r.transport || '');
      return `
    <tr class="overview-meta ${tone}">
      <td data-label="天數"><span class="day-badge">${esc(r.day)}</span></td>
      <td data-label="日期">${esc(r.date)}</td>
      <td data-label="主要地點">${esc(r.places)}</td>
      <td data-label="住宿">${esc(r.hotel)}</td>
      <td data-label="交通重點"><span class="transport-tag">${transport}</span></td>
    </tr>`;
    })
    .join('');
}

function daySections(days, tripId) {
  return (days || [])
    .map((day) => {
      const items = (day.timeline || [])
        .map(
          (item) => `
        <div class="timeline-item">
          ${item.time ? `<div class="timeline-time">${esc(item.time)}</div>` : ''}
          <div class="timeline-content">
            <h4>${esc(item.place)}</h4>
            <p>${esc(item.desc)}</p>
            ${item.detail ? `<p class="timeline-detail">${esc(item.detail)}</p>` : ''}
          </div>
        </div>`
        )
        .join('');
      const photo = prerenderPhotoHtml(tripId, day.photo, day.title, { className: 'ph--day' });
      return `
    <section id="${esc(day.id || `day${day.number}`)}" class="section day-section${photo ? ' day-section--photo' : ''}">
      ${photo}
      <div class="day-body">
        <div class="day-header">
          <div class="day-number">${esc(day.number)}</div>
          <div class="day-info">
            <span class="day-date">${esc(day.date)}</span>
            <h2>${esc(day.title)}</h2>
          </div>
        </div>
        <div class="timeline">${items}</div>
      </div>
    </section>`;
    })
    .join('');
}

function heroHtml(meta, days, tripId) {
  const cover = meta.cover?.src
    ? `${prerenderPhotoHtml(tripId, meta.cover, meta.title, { className: 'ph--hero', eager: true, creditPosition: 'hero', fetchPriority: 'high' })}<div class="hero-photo-overlay"></div>`
    : '';
  return `
    ${cover}
    <a class="hero-back" href="/" aria-label="返回行程總覽"><span>返回總覽</span></a>
    <div class="hero-content">
      <span class="hero-badge">${esc(meta.badge || '')}</span>
      <h1>${tripHeroTitleHtml(meta)}</h1>
      <p class="hero-subtitle">${esc(meta.subtitle || '')}</p>
      <div class="hero-info">
        <div class="info-item"><span>${esc(meta.dateRange || '')}</span></div>
        ${days?.length ? `<div class="info-item"><span>${days.length} 天</span></div>` : ''}
        ${meta.ticketSummary ? `<div class="info-item"><span>${esc(meta.ticketSummary)}</span></div>` : ''}
      </div>
    </div>`;
}

const THEME_STORY = { place: '景點', history: '歷史', culture: '文化' };
const THEME_FOOD = { food: '食物', sake: '酒' };

function chaptersHtml(items, tripId, themeMap, page) {
  if (!items?.length) {
    return `<div class="stories-empty"><p class="stories-empty-title">尚無章節</p></div>`;
  }
  return items
    .map((story, index) => {
      const n = String(index + 1).padStart(2, '0');
      const theme = themeMap[story.theme] || '';
      const meta = `
        <div class="story-chapter-meta">
          <span class="story-chapter-index" aria-hidden="true">${n}</span>
          ${theme ? `<span class="story-chapter-theme">${esc(theme)}</span>` : ''}
          ${story.kicker ? `<span class="story-chapter-kicker">${esc(story.kicker)}</span>` : ''}
        </div>`;
      const source =
        story.source?.url && story.source?.label
          ? `<a class="story-chapter-source" href="${esc(story.source.url)}" target="_blank" rel="noopener noreferrer">${esc(story.source.label)}</a>`
          : '';

      const relatedList = Array.isArray(story.relatedPhotos) ? story.relatedPhotos : [];
      if (hasEssayLayout(story, page)) {
        const hero = prerenderPhotoHtml(tripId, story.photo, story.title, {
          className: 'ph--story-hero',
          eager: index === 0,
          creditPosition: 'br',
        });
        const related = relatedList
          .slice(0, 4)
          .filter((p) => p?.src)
          .map((p) => prerenderPhotoHtml(tripId, p, story.title, { className: 'ph--story-related' }));
        const countClass =
          related.length === 1
            ? 'story-related-grid--1'
            : related.length === 2
              ? 'story-related-grid--2'
              : related.length === 4
                ? 'story-related-grid--4'
                : related.length >= 3
                  ? 'story-related-grid--3'
                  : '';
        const grid = related.length
          ? `<div class="story-related-grid ${countClass}" role="list" aria-label="相關照片">${related.join('')}</div>`
          : '';
        const reflection = story.reflection
          ? `<blockquote class="story-chapter-reflection">${esc(story.reflection)}</blockquote>`
          : '';
        return `
    <section id="${chapterId(index)}" class="story-chapter story-chapter--essay story-chapter--visible">
      <div class="story-chapter-essay">
        ${meta}
        <h2 class="story-chapter-title">${esc(story.title || '')}</h2>
        ${hero}
        ${reflection}
        ${grid}
        ${bodyHtml(story.body)}
        ${diagramHtml(story)}
        ${visitHtml(story.visit, page)}
        ${source}
      </div>
    </section>`;
      }

      const media = story.photo?.src
        ? prerenderPhotoHtml(tripId, story.photo, story.title, {
            className: 'ph--story',
            eager: index === 0,
          })
        : '<div class="story-chapter-fallback" aria-hidden="true"></div>';
      return `
    <section id="${chapterId(index)}" class="story-chapter story-chapter--visible">
      ${media}
      <div class="story-chapter-scrim" aria-hidden="true"></div>
      <div class="story-chapter-copy">
        ${meta}
        <h2 class="story-chapter-title">${esc(story.title || '')}</h2>
        ${bodyHtml(story.body)}
        ${source}
      </div>
    </section>`;
    })
    .join('');
}

function fillEmptyDiv(html, id, className, inner) {
  const re = new RegExp(
    `<div\\b(?=[^>]*\\bid="${id}")(?=[^>]*\\bclass="${className}")[^>]*>\\s*</div>`
  );
  if (!re.test(html)) throw new Error(`prerender: empty #${id} not found`);
  return html.replace(re, `<div id="${id}" class="${className}">${inner}</div>`);
}

function setDivHidden(html, id, hidden) {
  const re = new RegExp(`<div\\b[^>]*\\bid="${id}"[^>]*>`);
  if (!re.test(html)) throw new Error(`prerender: #${id} not found`);
  return html.replace(re, (tag) => {
    const without = tag.replace(/\s+hidden\b/g, '');
    return hidden ? without.replace(/\s*>$/, ' hidden>') : without;
  });
}

function injectTripNav(html, tripId, data) {
  const sections = navSectionAnchorsHtml(tripId, (id) => sectionIsVisible(data, id));
  let out = fillEmptyDiv(html, 'nav-container', 'nav-row nav-row--sections', sections);
  const daysHtml = navDayAnchorsHtml(tripId, data.days || []);
  if (daysHtml) {
    out = fillEmptyDiv(out, 'nav-days', 'nav-row nav-row--days', daysHtml);
  }
  return out;
}

function injectHeroBack(html, tripId) {
  if (html.includes('class="hero-back"')) return html;
  const anchor = heroBackAnchorHtml(tripUrl(tripId), '返回行程');
  const re = /<header\b[^>]*class="hero hero-stories"[^>]*>/;
  if (!re.test(html)) throw new Error('prerender: hero-stories not found');
  return html.replace(re, (tag) => `${tag}${anchor}`);
}

function absAssetUrl(tripId, rel) {
  return rel ? new URL(assetUrl(tripId, rel), ORIGIN).href : undefined;
}

function siteOrg() {
  return { '@type': 'Organization', '@id': `${ORIGIN}/#organization`, name: SITE_NAME, url: `${ORIGIN}/` };
}

function htmlLang(html) {
  return /<html\b[^>]*\slang="([^"]+)"/.exec(html)?.[1];
}

function blogPosting({ title, description, url, image, dates, lang }) {
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    headline: title,
    description,
    image,
    datePublished: dates?.published,
    dateModified: dates?.modified,
    inLanguage: lang,
    author: siteOrg(),
    publisher: siteOrg(),
  };
}

function breadcrumbList(url, crumbs) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: crumbs.map(([name, item], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item,
    })),
  };
}

function webSiteNode({ description, lang }) {
  return {
    '@type': 'WebSite',
    '@id': `${ORIGIN}/#website`,
    name: SITE_NAME,
    url: `${ORIGIN}/`,
    description,
    inLanguage: lang,
    publisher: siteOrg(),
  };
}

function injectJsonLd(html, graph) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph.filter(Boolean) }).replace(
    /</g,
    '\\u003c'
  );
  return html.replace('</head>', () => `    <script type="application/ld+json">${json}</script>\n</head>`);
}

function firstChapterPhotoUrl(tripId, items) {
  const item = (items || []).find((x) => x?.photo?.src);
  return item ? absAssetUrl(tripId, item.photo.src) : undefined;
}

function metaContent(html, attr, key) {
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]*)"`, 'i');
  return re.exec(html)?.[1];
}

function webpWidth(buf) {
  const fourcc = buf.toString('ascii', 12, 16);
  if (fourcc === 'VP8X') return 1 + buf.readUIntLE(24, 3);
  if (fourcc === 'VP8 ') return buf.readUInt16LE(26) & 0x3fff;
  if (fourcc === 'VP8L') return (buf.readUInt32LE(21) & 0x3fff) + 1;
  throw new Error(`unsupported webp ${fourcc}`);
}

function injectHubHeroSrcset(html) {
  const mobileRel = mobileRelFromMaster('images/hub-hero.webp');
  const masterPath = existsSync(join(DIST, 'images/hub-hero.webp'))
    ? join(DIST, 'images/hub-hero.webp')
    : join('public', 'images/hub-hero.webp');
  if (!existsSync(join(DIST, mobileRel)) && !existsSync(join('public', mobileRel))) return html;
  const attrs = responsivePhotoAttrs(
    { src: '/images/hub-hero.webp', srcMobile: `/${mobileRel}` },
    'ph--hero'
  );
  const width = webpWidth(readFileSync(masterPath));
  const srcset = attrs.srcset.replace(/ \d+w$/, ` ${width}w`);
  return html.replace(
    '<img class="ph-img" src="/images/hub-hero.webp"',
    `<img class="ph-img" src="${attrs.src}" srcset="${srcset}" sizes="${attrs.sizes}"`
  );
}

function injectHub(html, trips) {
  const sorted = sortTrips(trips);
  const upcoming = sorted.filter((t) => !tripIsPast(t));
  const past = sorted.filter((t) => tripIsPast(t));
  let out = fillEmptyDiv(html, 'hub-upcoming', 'hub-grid', upcoming.map(tripCardHtml).join(''));
  out = fillEmptyDiv(out, 'hub-past', 'hub-grid', past.map(tripCardHtml).join(''));
  out = setDivHidden(out, 'hub-upcoming-wrap', upcoming.length === 0);
  out = setDivHidden(out, 'hub-past-wrap', past.length === 0);
  return injectHubHeroSrcset(out);
}

function setBodyTheme(html, theme) {
  if (!theme) return html;
  return html.replace(/<body([^>]*)>/, (m, attrs) => {
    if (/class=/.test(attrs)) {
      return `<body${attrs.replace(/class="([^"]*)"/, `class="$1 theme-${theme}"`)}>`;
    }
    return `<body class="theme-${theme}"${attrs}>`;
  });
}

function writeTripPages(tripId, data, templates, dates, relatedElder) {
  const meta = data.meta || {};
  const enc = encodeURIComponent(tripId);
  const dir = join(DIST, 'trips', tripId);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  const image = coverUrl(tripId, meta.cover?.src);

  // trip index
  {
    const url = `${ORIGIN}/trips/${enc}/`;
    const { title, description } = tripPageMeta(meta, 'trip');
    let html = injectHead(templates.trip, { title, description, url, image });
    html = setBodyTheme(html, meta.theme);
    const hero = heroHtml(meta, data.days, tripId);
    html = html.replace(
      /<header id="hero-root" class="hero"><\/header>/,
      `<header id="hero-root" class="hero${meta.cover?.src ? ' hero-photo' : ''}">${hero}</header>`
    );
    html = html.replace(
      /<tbody id="overview-body"><\/tbody>/,
      `<tbody id="overview-body">${overviewRows(data.overview)}</tbody>`
    );
    const leadHtml = [introHtml(data.intro), quickFactsSectionHtml(data.quickFacts)]
      .filter(Boolean)
      .join('\n        ');
    if (leadHtml) {
      const overviewOpen = '<section id="overview" class="section">';
      if (!html.includes(overviewOpen)) throw new Error('prerender: overview section not found');
      html = html.replace(overviewOpen, () => `${leadHtml}\n        ${overviewOpen}`);
    }
    const faqHtml = faqSectionHtml(data.faq);
    if (faqHtml) {
      const highlightsOpen = '<section id="highlights" class="section" hidden>';
      if (!html.includes(highlightsOpen)) throw new Error('prerender: highlights section not found');
      html = html.replace(highlightsOpen, `${faqHtml}\n        ${highlightsOpen}`);
    }
    const elderGuideHtml = elderGuideSectionHtml(data.elderGuide);
    if (elderGuideHtml) {
      const highlightsOpen = '<section id="highlights" class="section" hidden>';
      if (!html.includes(highlightsOpen)) throw new Error('prerender: highlights section not found');
      html = html.replace(highlightsOpen, `${elderGuideHtml}\n        ${highlightsOpen}`);
    }
    html = html.replace(
      /<div id="days-root"><\/div>/,
      `<div id="days-root">${daySections(data.days, tripId)}</div>`
    );
    const relatedElderHtml = relatedElderSectionHtml(relatedElder);
    if (relatedElderHtml) {
      const manholeOpen = '<section id="manhole-aside"';
      if (!html.includes(manholeOpen)) throw new Error('prerender: manhole-aside section not found');
      html = html.replace(manholeOpen, () => `${relatedElderHtml}\n        ${manholeOpen}`);
    }
    html = injectTripNav(html, tripId, data);
    {
      const lang = htmlLang(html);
      const tripCanon = `${ORIGIN}/trips/${enc}/`;
      html = injectJsonLd(html, [
        blogPosting({
          title,
          description,
          url,
          image: absAssetUrl(tripId, meta.cover?.src),
          dates: dates?.trip,
          lang,
        }),
        breadcrumbList(url, [
          [SITE_NAME, `${ORIGIN}/`],
          [meta.title, tripCanon],
        ]),
      ]);
    }
    writeFileSync(join(dir, 'index.html'), html);
  }

  // stories
  {
    const url = `${ORIGIN}/trips/${enc}/stories.html`;
    const { title, description } = tripPageMeta(meta, 'stories');
    let html = injectHead(templates.stories, { title, description, url, image });
    html = setBodyTheme(html, meta.theme);
    const h1 = meta.title ? `${esc(meta.title)} · 風土` : '風土';
    html = html.replace(
      /<h1 id="stories-trip-title">[^<]*<\/h1>/,
      `<h1 id="stories-trip-title">${h1}</h1>`
    );
    html = html.replace(
      /<main id="stories-root" class="stories-chapters" aria-label="風土"><\/main>/,
      `<main id="stories-root" class="stories-chapters" aria-label="風土">${chaptersHtml(data.stories, tripId, THEME_STORY, 'stories')}</main>`
    );
    html = injectHeroBack(html, tripId);
    html = fillEmptyDiv(html, 'chapter-nav', 'chapter-nav', chapterNavHtml(tripId, data, 'stories'));
    {
      const lang = htmlLang(html);
      const tripCanon = `${ORIGIN}/trips/${enc}/`;
      const graph = [];
      if (data.stories?.length) {
        graph.push(
          blogPosting({
            title,
            description,
            url,
            image: firstChapterPhotoUrl(tripId, data.stories),
            dates: dates?.stories,
            lang,
          })
        );
      }
      graph.push(
        breadcrumbList(url, [
          [SITE_NAME, `${ORIGIN}/`],
          [meta.title, tripCanon],
          ['風土', url],
        ])
      );
      html = injectJsonLd(html, graph);
    }
    writeFileSync(join(dir, 'stories.html'), html);
  }

  // food
  {
    const url = `${ORIGIN}/trips/${enc}/food.html`;
    const { title, description } = tripPageMeta(meta, 'food');
    let html = injectHead(templates.food, { title, description, url, image });
    html = setBodyTheme(html, meta.theme);
    const h1 = meta.title ? `${esc(meta.title)} · 飲食` : '飲食';
    html = html.replace(
      /<h1 id="food-trip-title">[^<]*<\/h1>/,
      `<h1 id="food-trip-title">${h1}</h1>`
    );
    html = html.replace(
      /<main id="food-root" class="stories-chapters" aria-label="飲食"><\/main>/,
      `<main id="food-root" class="stories-chapters" aria-label="飲食">${chaptersHtml(data.foods, tripId, THEME_FOOD, 'food')}</main>`
    );
    html = injectHeroBack(html, tripId);
    html = fillEmptyDiv(html, 'chapter-nav', 'chapter-nav', chapterNavHtml(tripId, data, 'food'));
    {
      const lang = htmlLang(html);
      const tripCanon = `${ORIGIN}/trips/${enc}/`;
      const graph = [];
      if (data.foods?.length) {
        graph.push(
          blogPosting({
            title,
            description,
            url,
            image: firstChapterPhotoUrl(tripId, data.foods),
            dates: dates?.food,
            lang,
          })
        );
      }
      graph.push(
        breadcrumbList(url, [
          [SITE_NAME, `${ORIGIN}/`],
          [meta.title, tripCanon],
          ['飲食', url],
        ])
      );
      html = injectJsonLd(html, graph);
    }
    writeFileSync(join(dir, 'food.html'), html);
  }
}

function main() {
  const tripTpl = join(DIST, 'trip.html');
  const storiesTpl = join(DIST, 'stories.html');
  const foodTpl = join(DIST, 'food.html');
  if (!existsSync(tripTpl)) {
    console.error('prerender: dist/trip.html missing — run vite build first');
    process.exit(1);
  }

  const templates = {
    trip: readFileSync(tripTpl, 'utf8'),
    stories: readFileSync(storiesTpl, 'utf8'),
    food: readFileSync(foodTpl, 'utf8'),
  };

  const manifest = JSON.parse(readFileSync('trips/manifest.json', 'utf8'));
  const loaded = manifest.trips.flatMap((trip) => {
    const path = join('trips', trip.id, 'itinerary.json');
    if (!existsSync(path)) {
      console.warn('prerender: skip missing', path);
      return [];
    }
    return [{ trip, data: JSON.parse(readFileSync(path, 'utf8')) }];
  });
  const elderTrips = loaded.filter(({ data }) => data.elderGuide).map(({ trip }) => trip);
  for (const { trip, data } of loaded) {
    const relatedElder = data.elderGuide ? elderTrips.filter((t) => t.id !== trip.id) : [];
    writeTripPages(trip.id, data, templates, trip.dates, relatedElder);
  }
  const indexPath = join(DIST, 'index.html');
  if (!existsSync(indexPath)) throw new Error('prerender: dist/index.html missing');
  let indexHtml = injectHub(readFileSync(indexPath, 'utf8'), manifest.trips);
  {
    const lang = htmlLang(indexHtml);
    const description = metaContent(indexHtml, 'name', 'description');
    indexHtml = injectJsonLd(indexHtml, [webSiteNode({ description, lang })]);
  }
  writeFileSync(indexPath, indexHtml);
  console.log('prerender: wrote trip/stories/food HTML for', loaded.length, 'trips');
}

main();
