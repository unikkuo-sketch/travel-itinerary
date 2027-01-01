/**
 * ponytail: one assert file for non-trivial path / prefecture logic.
 * Upgrade: add cases here; do not introduce a test framework.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bodyHtml, chapterNavHtml, hasEssayLayout, visitHtml } from '../js/chapters.js';
import { tripIdFromPath, tripUrl } from '../js/load-trip.js';
import { isJapanTrip, manholeMapUrl, resolvePrefectures } from '../js/manhole.js';
import { tripPageMeta } from '../js/seo.js';
import { SITE_ORIGIN } from '../js/site.js';
import { tipHtml } from '../js/render.js';
import {
  mobileRelFromMaster,
  resolveTripPhoto,
  responsivePhotoAttrs,
} from '../js/photo.js';

assert.equal(tripIdFromPath('/trips/foo_bar/', ''), 'foo_bar');
assert.equal(tripIdFromPath('/trips/foo_bar', ''), 'foo_bar');
assert.equal(tripIdFromPath('/trips/manifest.json', ''), null);
assert.equal(tripIdFromPath('/trips/_template/', ''), null);
assert.equal(tripIdFromPath('/shopping.html', '?trip=abc'), 'abc');
assert.equal(
  tripIdFromPath(`/trips/${encodeURIComponent('2026_日本熱海長瀞_家族旅遊')}/`, ''),
  '2026_日本熱海長瀞_家族旅遊'
);

assert.equal(tripUrl('x'), '/trips/x/');
assert.equal(tripUrl('x', 'shopping'), '/shopping.html?trip=x');
assert.equal(tripUrl('x', 'stories'), '/trips/x/stories.html');
assert.equal(tripUrl('x', 'food'), '/trips/x/food.html');

assert.equal(isJapanTrip({}, '2026_日本熱海長瀞_家族旅遊'), true);
assert.equal(isJapanTrip({ title: 'Tuscany' }, '2027_義大利托斯卡尼_蜜月'), false);

const prefs = resolvePrefectures({ routeRegions: '宮城・青森' });
assert.deepEqual(
  prefs.map((p) => p.code),
  ['04', '02']
);
assert.match(manholeMapUrl('04'), /prefecture=04/);

assert.equal(SITE_ORIGIN, 'https://universum-sliver.vercel.app');

const fallback = tripPageMeta(
  { title: '範例行程', subtitle: 'A × B', badge: '2023年' },
  'trip'
);
assert.equal(fallback.title, '範例行程 | 2023年');
assert.equal(fallback.description, 'A × B');
assert.equal(
  tripPageMeta({ title: '範例行程', subtitle: 'A × B' }, 'stories').title,
  '風土 | 範例行程'
);
const seoMeta = {
  title: '顯示用標題',
  subtitle: '副標',
  badge: '2023年',
  seo: {
    title: 'SEO 行程標題',
    description: 'SEO 行程描述',
    stories: { title: 'SEO 風土標題', description: 'SEO 風土描述' },
    food: { title: 'SEO 飲食標題', description: 'SEO 飲食描述' },
  },
};
assert.deepEqual(tripPageMeta(seoMeta, 'trip'), {
  title: 'SEO 行程標題',
  description: 'SEO 行程描述',
});
assert.deepEqual(tripPageMeta(seoMeta, 'stories'), {
  title: 'SEO 風土標題',
  description: 'SEO 風土描述',
});
assert.deepEqual(tripPageMeta(seoMeta, 'food'), {
  title: 'SEO 飲食標題',
  description: 'SEO 飲食描述',
});

assert.equal(tipHtml('✅ <strong>栗林公園</strong>：預留兩小時'), '✅ <strong>栗林公園</strong>：預留兩小時');
assert.equal(tipHtml('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
assert.equal(
  tipHtml('<strong onclick="alert(1)">x</strong>'),
  '&lt;strong onclick=&quot;alert(1)&quot;&gt;x&lt;/strong&gt;'
);
assert.equal(tipHtml('a & b < c'), 'a &amp; b &lt; c');

assert.equal(bodyHtml('一段'), '<p class="story-chapter-body">一段</p>');
assert.equal((bodyHtml('一\n\n二\r\n\r\n三\n同段').match(/<p /g) || []).length, 3);
assert.equal(bodyHtml(''), '');
assert.ok(bodyHtml('<b>').includes('&lt;b&gt;'));
assert.equal(visitHtml(undefined, 'food'), '');
assert.equal(visitHtml({ when: ' ', other: 'x' }, 'food'), '');
assert.equal(
  visitHtml({ tip: '<i>', ordered: '厚切牛舌' }, 'food'),
  '<dl class="story-visit" aria-label="實訪備註"><div><dt>點了</dt><dd>厚切牛舌</dd></div><div><dt>提醒</dt><dd>&lt;i&gt;</dd></div></dl>'
);
assert.equal(hasEssayLayout({ visit: { when: '' } }, 'food'), false);
assert.equal(hasEssayLayout({ visit: { when: '第 1 天' } }, 'food'), true);
assert.equal(chapterNavHtml('x', { stories: [{ title: 'A' }], foods: [] }, 'stories'), '');
assert.ok(chapterNavHtml('x', { stories: [], foods: [{ title: 'A' }] }, 'stories').includes('href="/trips/x/food.html"'));

assert.equal(mobileRelFromMaster('photos/cover.webp'), 'photos/cover-1200.webp');
assert.equal(mobileRelFromMaster('images/hub-hero.webp'), 'images/hub-hero-1200.webp');
assert.equal(mobileRelFromMaster('https://example.com/a.webp'), '');
assert.deepEqual(
  responsivePhotoAttrs({ src: '/trips/x/photos/day1.webp' }, 'ph--day'),
  { src: '/trips/x/photos/day1.webp', srcset: '', sizes: '' }
);
assert.deepEqual(
  responsivePhotoAttrs(
    { src: '/trips/x/photos/day1.webp', srcMobile: '/trips/x/photos/day1-1200.webp' },
    'ph--day'
  ),
  {
    src: '/trips/x/photos/day1-1200.webp',
    srcset: '/trips/x/photos/day1-1200.webp 1200w, /trips/x/photos/day1.webp 1800w',
    sizes: '100vw',
  }
);
assert.equal(
  responsivePhotoAttrs(
    { src: '/trips/x/photos/cover.webp', srcMobile: '/trips/x/photos/cover-1200.webp' },
    'ph--hero'
  ).srcset,
  '/trips/x/photos/cover-1200.webp 1200w, /trips/x/photos/cover.webp 2000w'
);
assert.equal(
  responsivePhotoAttrs(
    { src: '/trips/x/photos/story-a.webp', srcMobile: '/trips/x/photos/story-a-1200.webp' },
    'ph--story-related'
  ).srcset,
  ''
);
assert.equal(resolveTripPhoto({ src: 'photos/day1.webp' }, 'x').srcMobile, undefined);

/** visit.when must be `Day N` or `Day 3、Day 4`. Author-written exceptions stay until the author confirms. */
const VISIT_WHEN_RE = /^Day \d+(、Day \d+)*$/;
const VISIT_WHEN_AUTHOR_EXCEPTIONS = [
  {
    tripId: '2026_日本青森仙台秋田_家族旅遊',
    collection: 'foods',
    title: '善治郎 厚切牛舌',
    when: '第一天晚餐',
    note: '12/27 作者 Notion 留言原句，待作者確認後再改成 Day 1',
  },
];

assert.equal(VISIT_WHEN_RE.test('Day 1'), true);
assert.equal(VISIT_WHEN_RE.test('Day 3、Day 4'), true);
assert.equal(VISIT_WHEN_RE.test('Day 1 下午'), false);
assert.equal(VISIT_WHEN_RE.test('2018/06 Day 1（06/02）14:30'), false);
assert.equal(VISIT_WHEN_RE.test('第一天晚餐'), false);

const tripsRoot = 'trips';
for (const tripId of readdirSync(tripsRoot)) {
  const itineraryPath = join(tripsRoot, tripId, 'itinerary.json');
  let raw;
  try {
    raw = readFileSync(itineraryPath, 'utf8');
  } catch {
    continue;
  }
  const data = JSON.parse(raw);
  for (const collection of ['stories', 'foods']) {
    for (const item of data[collection] ?? []) {
      const when = item?.visit?.when;
      if (when == null || String(when).trim() === '') continue;
      const value = String(when).trim();
      const allowed = VISIT_WHEN_AUTHOR_EXCEPTIONS.some(
        (ex) =>
          ex.tripId === tripId &&
          ex.collection === collection &&
          ex.title === item.title &&
          ex.when === value
      );
      assert.ok(
        allowed || VISIT_WHEN_RE.test(value),
        `${itineraryPath} ${collection}「${item.title}」visit.when 必須符合 ${VISIT_WHEN_RE}，目前是 ${JSON.stringify(value)}`
      );
    }
  }
}

console.log('check: ok');
