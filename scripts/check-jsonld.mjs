/**
 * Assert JSON-LD in dist/ after `npm run build`. No extra dependencies.
 */
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { tripPageMeta, tripCanonicalUrl } from '../js/seo.js';
import { SITE_ORIGIN, SITE_NAME } from '../js/site.js';

const DIST = 'dist';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function decodeHtml(s) {
  return String(s ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseJsonLd(html, label) {
  const re = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  const blocks = [...html.matchAll(re)];
  assert.equal(blocks.length, 1, `${label}: expected exactly one JSON-LD block, got ${blocks.length}`);
  return JSON.parse(blocks[0][1]);
}

function graphTypes(data) {
  assert.equal(data['@context'], 'https://schema.org');
  assert.ok(Array.isArray(data['@graph']), '@graph must be an array');
  return data['@graph'];
}

function byType(graph, type) {
  return graph.filter((n) => n['@type'] === type);
}

function pageTitle(html) {
  const m = /<title>([^<]*)<\/title>/.exec(html);
  assert.ok(m, 'missing <title>');
  return decodeHtml(m[1]);
}

function pageDescription(html) {
  const m = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
  assert.ok(m, 'missing meta description');
  return decodeHtml(m[1]);
}

function pageCanonical(html) {
  const m = /<link\s+rel="canonical"\s+href="([^"]*)"/i.exec(html);
  assert.ok(m, 'missing canonical');
  return m[1];
}

function pageLang(html) {
  const m = /<html\b[^>]*\slang="([^"]+)"/i.exec(html);
  assert.ok(m, 'missing html lang');
  return m[1];
}

function assertOrg(node, label) {
  assert.equal(node['@type'], 'Organization', label);
  assert.equal(node.name, SITE_NAME, label);
  assert.equal(node.url, `${SITE_ORIGIN}/`, label);
  assert.equal(node['@id'], `${SITE_ORIGIN}/#organization`, label);
}

function assertDates(node, dates, label) {
  if (!dates) {
    assert.equal(node.datePublished, undefined, `${label}: unexpected datePublished`);
    assert.equal(node.dateModified, undefined, `${label}: unexpected dateModified`);
    return;
  }
  if (dates.published) {
    assert.equal(node.datePublished, dates.published, `${label}: datePublished`);
    assert.match(dates.published, DATE_RE);
  } else {
    assert.equal(node.datePublished, undefined, `${label}: datePublished should be omitted`);
  }
  if (dates.modified) {
    assert.equal(node.dateModified, dates.modified, `${label}: dateModified`);
    assert.match(dates.modified, DATE_RE);
  } else {
    assert.equal(node.dateModified, undefined, `${label}: dateModified should be omitted`);
  }
  if (dates.published && dates.modified) {
    assert.ok(dates.published <= dates.modified, `${label}: published after modified`);
  }
}

function imgSrcs(html) {
  const urls = [];
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    const src = /\ssrc="([^"]+)"/.exec(tag)?.[1];
    if (src) urls.push(src);
    const srcset = /\ssrcset="([^"]+)"/.exec(tag)?.[1];
    if (srcset) {
      for (const cand of srcset.split(',')) {
        const u = cand.trim().split(/\s+/)[0];
        if (u) urls.push(u);
      }
    }
  }
  return urls;
}

function imageOnPage(imageUrl, html) {
  const targetPath = new URL(imageUrl).pathname;
  return imgSrcs(html).some((src) => {
    if (src === imageUrl) return true;
    try {
      return new URL(src, SITE_ORIGIN).pathname === targetPath;
    } catch {
      return false;
    }
  });
}

function distPathFromUrl(url) {
  const u = new URL(url);
  assert.equal(u.origin, SITE_ORIGIN, 'image origin');
  return join(DIST, decodeURIComponent(u.pathname));
}

function firstChapterRel(items) {
  const item = (items || []).find((x) => x?.photo?.src);
  return item?.photo?.src;
}

function checkBlogPage({
  htmlPath,
  tripId,
  page,
  meta,
  data,
  dates,
  breadcrumbTrail,
  imageRel,
}) {
  const html = readFileSync(htmlPath, 'utf8');
  const label = htmlPath;
  const { title, description } = tripPageMeta(meta, page);
  const url = tripCanonicalUrl(tripId, page);
  const lang = pageLang(html);
  const graph = graphTypes(parseJsonLd(html, label));
  const posts = byType(graph, 'BlogPosting');
  const crumbs = byType(graph, 'BreadcrumbList');
  const hasContent =
    page === 'trip' ||
    (page === 'stories' && data.stories?.length) ||
    (page === 'food' && data.foods?.length);

  if (hasContent) {
    assert.equal(posts.length, 1, `${label}: BlogPosting count`);
    const post = posts[0];
    assert.equal(post.url, url, `${label}: url`);
    assert.equal(post.mainEntityOfPage['@id'], url, `${label}: mainEntityOfPage`);
    assert.equal(pageCanonical(html), url, `${label}: canonical`);
    assert.equal(tripCanonicalUrl(tripId, page), url, `${label}: tripCanonicalUrl`);
    assert.equal(post.headline, pageTitle(html), `${label}: headline/title`);
    assert.equal(post.headline, title, `${label}: headline meta`);
    assert.equal(post.description, pageDescription(html), `${label}: description/html`);
    assert.equal(post.description, description, `${label}: description meta`);
    assert.equal(post.inLanguage, lang, `${label}: inLanguage`);
    assertOrg(post.author, `${label}: author`);
    assertOrg(post.publisher, `${label}: publisher`);
    assertDates(post, dates, label);

    if (imageRel) {
      const imageUrl = `${SITE_ORIGIN}/trips/${encodeURIComponent(tripId)}/${imageRel}`;
      assert.equal(post.image, imageUrl, `${label}: image url`);
      assert.ok(imageOnPage(imageUrl, html), `${label}: image in img src`);
      const fp = distPathFromUrl(imageUrl);
      assert.ok(existsSync(fp), `${label}: image file ${fp}`);
    } else {
      assert.equal(post.image, undefined, `${label}: image should be omitted`);
    }
  } else {
    assert.equal(posts.length, 0, `${label}: BlogPosting should be absent`);
  }

  assert.equal(crumbs.length, 1, `${label}: BreadcrumbList count`);
  const list = crumbs[0];
  assert.equal(list['@id'], `${url}#breadcrumb`, `${label}: breadcrumb @id`);
  const elements = list.itemListElement;
  assert.equal(elements.length, breadcrumbTrail.length, `${label}: breadcrumb length`);
  elements.forEach((el, i) => {
    const [name, item] = breadcrumbTrail[i];
    assert.equal(el.position, i + 1, `${label}: position ${i + 1}`);
    assert.equal(el.name, name, `${label}: crumb name ${i + 1}`);
    assert.equal(el.item, item, `${label}: crumb item ${i + 1}`);
  });
}

function checkHome(htmlPath) {
  const html = readFileSync(htmlPath, 'utf8');
  const label = htmlPath;
  const graph = graphTypes(parseJsonLd(html, label));
  assert.equal(byType(graph, 'BlogPosting').length, 0, `${label}: no BlogPosting`);
  assert.equal(byType(graph, 'BreadcrumbList').length, 0, `${label}: no BreadcrumbList`);
  const sites = byType(graph, 'WebSite');
  assert.equal(sites.length, 1, `${label}: WebSite count`);
  const site = sites[0];
  assert.equal(site.name, SITE_NAME);
  assert.equal(site.url, `${SITE_ORIGIN}/`);
  assert.equal(pageCanonical(html), `${SITE_ORIGIN}/`);
  assert.equal(site.description, pageDescription(html));
  assert.equal(site.inLanguage, pageLang(html));
  assertOrg(site.publisher, `${label}: publisher`);
}

const manifest = JSON.parse(readFileSync('trips/manifest.json', 'utf8'));
const tripCanon = (id) => `${SITE_ORIGIN}/trips/${encodeURIComponent(id)}/`;

for (const t of manifest.trips) {
  const id = t.id;
  const dataPath = join('trips', id, 'itinerary.json');
  if (!existsSync(dataPath)) continue;
  const data = JSON.parse(readFileSync(dataPath, 'utf8'));
  const meta = data.meta || {};
  const base = join(DIST, 'trips', id);

  checkBlogPage({
    htmlPath: join(base, 'index.html'),
    tripId: id,
    page: 'trip',
    meta,
    data,
    dates: t.dates?.trip,
    breadcrumbTrail: [
      [SITE_NAME, `${SITE_ORIGIN}/`],
      [meta.title, tripCanon(id)],
    ],
    imageRel: meta.cover?.src,
  });

  checkBlogPage({
    htmlPath: join(base, 'stories.html'),
    tripId: id,
    page: 'stories',
    meta,
    data,
    dates: t.dates?.stories,
    breadcrumbTrail: [
      [SITE_NAME, `${SITE_ORIGIN}/`],
      [meta.title, tripCanon(id)],
      ['風土', tripCanonicalUrl(id, 'stories')],
    ],
    imageRel: firstChapterRel(data.stories),
  });

  checkBlogPage({
    htmlPath: join(base, 'food.html'),
    tripId: id,
    page: 'food',
    meta,
    data,
    dates: t.dates?.food,
    breadcrumbTrail: [
      [SITE_NAME, `${SITE_ORIGIN}/`],
      [meta.title, tripCanon(id)],
      ['飲食', tripCanonicalUrl(id, 'food')],
    ],
    imageRel: firstChapterRel(data.foods),
  });
}

checkHome(join(DIST, 'index.html'));

const noJsonLd = ['privacy.html', 'shopping.html', '404.html', 'trip.html', 'stories.html', 'food.html'];
for (const file of noJsonLd) {
  const p = join(DIST, file);
  if (!existsSync(p)) continue;
  const html = readFileSync(p, 'utf8');
  assert.ok(!html.includes('application/ld+json'), `${file} must not contain JSON-LD`);
}

for (const name of readdirSync(DIST)) {
  if (!name.endsWith('.html')) continue;
  if (name === 'index.html') continue;
  if (noJsonLd.includes(name)) {
    const html = readFileSync(join(DIST, name), 'utf8');
    assert.ok(!html.includes('application/ld+json'), `${name} must not contain JSON-LD`);
  }
}

console.log('check-jsonld: ok (19 pages with JSON-LD; excluded shells clean)');