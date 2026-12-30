import { tripUrl } from './load-trip.js';
import { esc } from './photo.js';

/** Shared by stories.js, food.js and scripts/prerender-trips.mjs so static and hydrated HTML match. */

const PAGES = {
  stories: { label: '風土', dataKey: 'stories' },
  food: { label: '飲食', dataKey: 'foods' },
};

const VISIT_LABELS = {
  stories: { when: '時間', ordered: '走法', wait: '人潮', paid: '花費', tip: '提醒' },
  food: { when: '時間', ordered: '點了', wait: '排隊', paid: '花費', tip: '提醒' },
};

export function chapterId(index) {
  return `chapter-${index + 1}`;
}

/** Blank lines in `body` separate paragraphs. */
export function bodyParagraphs(body) {
  return String(body ?? '')
    .split(/\r?\n[ \t]*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function bodyHtml(body) {
  return bodyParagraphs(body)
    .map((p) => `<p class="story-chapter-body">${esc(p)}</p>`)
    .join('');
}

function visitRows(visit, page) {
  return Object.entries(VISIT_LABELS[page])
    .map(([key, label]) => [label, String(visit?.[key] ?? '').trim()])
    .filter(([, value]) => value);
}

export function visitHtml(visit, page) {
  const rows = visitRows(visit, page);
  if (!rows.length) return '';
  const items = rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('');
  return `<dl class="story-visit" aria-label="實訪備註">${items}</dl>`;
}

/** Visit notes need the single-column layout; they do not fit over a full-bleed photo. */
export function hasEssayLayout(item, page) {
  return Boolean(
    item.reflection ||
      item.photo?.objectFit === 'contain' ||
      (Array.isArray(item.relatedPhotos) && item.relatedPhotos.length) ||
      visitRows(item.visit, page).length
  );
}

function pageSwitchHtml(tripId, data, page) {
  const other = page === 'stories' ? 'food' : 'stories';
  if (!data[PAGES[other].dataKey]?.length) return '';
  const links = Object.entries(PAGES)
    .map(([key, { label }]) =>
      key === page
        ? `<span class="page-switch-link page-switch-link--current" aria-current="page">${label}</span>`
        : `<a class="page-switch-link" href="${tripUrl(tripId, key)}">${label}</a>`
    )
    .join('');
  return `<nav class="page-switch" aria-label="風土與飲食">${links}</nav>`;
}

function tocHtml(items) {
  if (!items || items.length < 2) return '';
  const links = items
    .map((item, i) => {
      const n = String(i + 1).padStart(2, '0');
      return `<li><a class="chapter-toc-link" href="#${chapterId(i)}"><span class="chapter-toc-index" aria-hidden="true">${n}</span>${esc(item.title || '')}</a></li>`;
    })
    .join('');
  return `<nav class="chapter-toc" aria-label="章節目錄"><ol>${links}</ol></nav>`;
}

export function chapterNavHtml(tripId, data, page) {
  return pageSwitchHtml(tripId, data, page) + tocHtml(data[PAGES[page].dataKey]);
}

export function mountChapterNav(tripId, data, page) {
  const el = document.getElementById('chapter-nav');
  if (el && !el.childElementCount) el.innerHTML = chapterNavHtml(tripId, data, page);
}

/** Chapters may not exist yet when the browser first resolves the hash. */
export function scrollToChapterHash() {
  if (!/^#chapter-\d+$/.test(location.hash)) return;
  document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' });
}

const TATEYAMA_STOPS = ['富山', '立山', '美女平', '室堂', '大觀峰', '黑部平', '黑部湖', '黑部水壩', '扇澤'];
const TATEYAMA_LEGS = [
  { mode: '富山地方鐵道', detail: '65分・31.3km' },
  { mode: '立山纜車', detail: '7分・1.3km' },
  { mode: '立山高原巴士', detail: '50分・23km' },
  { mode: '立山隧道無軌電車', detail: '10分・3.7km' },
  { mode: '立山空中纜車', detail: '7分・1.7km' },
  { mode: '黑部纜車', detail: '5分・0.8km' },
  { mode: '步行', detail: '約15分' },
  { mode: '關電隧道無軌電車', detail: '16分・6.1km' },
];
const TATEYAMA_NOTE = '這趟最遠到扇澤，原路折返回富山，全日來回約 9 小時';
const TATEYAMA_SOURCE =
  '時間與距離依立山黑部阿爾卑斯路線官方導覽摺頁。扇澤至信濃大町、扇澤至長野兩條支線的時間與距離依官方網站交通方式頁。';
const TATEYAMA_SKIP = '這趟沒走';
const TATEYAMA_ALT =
  '立山黑部阿爾卑斯路線圖：富山→（富山地方鐵道 65分・31.3km）→立山→（立山纜車 7分・1.3km）→美女平→（立山高原巴士 50分・23km）→室堂→（立山隧道無軌電車 10分・3.7km）→大觀峰→（立山空中纜車 7分・1.7km）→黑部平→（黑部纜車 5分・0.8km）→黑部湖→（步行 約15分）→黑部水壩→（關電隧道無軌電車 16分・6.1km）→扇澤。這趟最遠到扇澤，原路折返回富山，全日來回約 9 小時。扇澤之後為這趟沒走的兩條支線：扇澤→（路線巴士 40分・18km）→信濃大町；扇澤→（特急巴士 100分・61km）→長野。時間與距離依立山黑部阿爾卑斯路線官方導覽摺頁。扇澤至信濃大町、扇澤至長野兩條支線的時間與距離依官方網站交通方式頁。';

function tateyamaWideSvg() {
  const row1 = [78, 228, 378, 528, 678];
  const row2 = [678, 528, 378, 228];
  const y1 = 78;
  const y2 = 228;
  const stops = [
    ...row1.map((x, i) => ({ x, y: y1, name: TATEYAMA_STOPS[i] })),
    ...row2.map((x, i) => ({ x, y: y2, name: TATEYAMA_STOPS[i + 5] })),
  ];
  const stopMarks = stops
    .map(
      (s) =>
        `<circle class="story-route-dot" cx="${s.x}" cy="${s.y}" r="7"></circle>` +
        `<text class="story-route-stop" x="${s.x}" y="${s.y - 18}" text-anchor="middle">${esc(s.name)}</text>`
    )
    .join('');
  const hLeg = (x1, x2, y, leg) => {
    const mx = (x1 + x2) / 2;
    const left = Math.min(x1, x2);
    const right = Math.max(x1, x2);
    return (
      `<line class="story-route-line" x1="${left + 10}" y1="${y}" x2="${right - 10}" y2="${y}"></line>` +
      `<text class="story-route-leg" x="${mx}" y="${y + 22}" text-anchor="middle">${esc(leg.mode)}</text>` +
      `<text class="story-route-detail" x="${mx}" y="${y + 36}" text-anchor="middle">${esc(leg.detail)}</text>`
    );
  };
  const legs = [
    hLeg(row1[0], row1[1], y1, TATEYAMA_LEGS[0]),
    hLeg(row1[1], row1[2], y1, TATEYAMA_LEGS[1]),
    hLeg(row1[2], row1[3], y1, TATEYAMA_LEGS[2]),
    hLeg(row1[3], row1[4], y1, TATEYAMA_LEGS[3]),
    `<path class="story-route-line" d="M678 ${y1 + 10} V${y2 - 10}"></path>` +
      `<text class="story-route-leg" x="692" y="${(y1 + y2) / 2 - 6}">${esc(TATEYAMA_LEGS[4].mode)}</text>` +
      `<text class="story-route-detail" x="692" y="${(y1 + y2) / 2 + 10}">${esc(TATEYAMA_LEGS[4].detail)}</text>`,
    hLeg(row2[0], row2[1], y2, TATEYAMA_LEGS[5]),
    hLeg(row2[1], row2[2], y2, TATEYAMA_LEGS[6]),
    hLeg(row2[2], row2[3], y2, TATEYAMA_LEGS[7]),
  ].join('');
  const skip = `
      <path class="story-route-line story-route-line--skip" d="M228 ${y2 + 10} V292"></path>
      <path class="story-route-line story-route-line--skip" d="M228 292 L148 348"></path>
      <path class="story-route-line story-route-line--skip" d="M228 292 L456 348"></path>
      <text class="story-route-skip" x="242" y="286">${esc(TATEYAMA_SKIP)}</text>
      <text class="story-route-leg story-route-leg--skip" x="52" y="322">路線巴士</text>
      <text class="story-route-detail story-route-detail--skip" x="52" y="338">40分・18km</text>
      <circle class="story-route-dot story-route-dot--skip" cx="140" cy="356" r="7"></circle>
      <text class="story-route-stop story-route-stop--skip" x="140" y="386" text-anchor="middle">信濃大町</text>
      <text class="story-route-leg story-route-leg--skip" x="368" y="296" text-anchor="middle">特急巴士</text>
      <text class="story-route-detail story-route-detail--skip" x="368" y="310" text-anchor="middle">100分・61km</text>
      <circle class="story-route-dot story-route-dot--skip" cx="464" cy="356" r="7"></circle>
      <text class="story-route-stop story-route-stop--skip" x="464" y="386" text-anchor="middle">長野</text>`;
  return `<svg class="story-route-svg story-route-svg--wide" viewBox="0 0 820 410" role="img" aria-labelledby="tateyama-route-title-wide tateyama-route-desc-wide">
      <title id="tateyama-route-title-wide">立山黑部阿爾卑斯路線圖</title>
      <desc id="tateyama-route-desc-wide">${esc(TATEYAMA_ALT)}</desc>
      <rect class="story-route-bg" x="0" y="0" width="820" height="410" rx="12"></rect>
      ${legs}
      ${stopMarks}
      ${skip}
    </svg>`;
}

function tateyamaNarrowSvg() {
  const x = 36;
  const startY = 36;
  const gap = 78;
  const parts = [];
  TATEYAMA_STOPS.forEach((name, i) => {
    const y = startY + i * gap;
    parts.push(`<circle class="story-route-dot" cx="${x}" cy="${y}" r="7"></circle>`);
    parts.push(`<text class="story-route-stop" x="${x + 18}" y="${y + 5}">${esc(name)}</text>`);
    if (i < TATEYAMA_LEGS.length) {
      const y2 = y + gap;
      const leg = TATEYAMA_LEGS[i];
      parts.push(`<line class="story-route-line" x1="${x}" y1="${y + 10}" x2="${x}" y2="${y2 - 10}"></line>`);
      parts.push(`<text class="story-route-leg" x="${x + 18}" y="${y + 32}">${esc(leg.mode)}</text>`);
      parts.push(`<text class="story-route-detail" x="${x + 18}" y="${y + 48}">${esc(leg.detail)}</text>`);
    }
  });
  const ogiY = startY + (TATEYAMA_STOPS.length - 1) * gap;
  const branchY = ogiY + 108;
  const naganoX = 228;
  parts.push(`<line class="story-route-line story-route-line--skip" x1="${x}" y1="${ogiY + 10}" x2="${x}" y2="${branchY - 10}"></line>`);
  parts.push(`<text class="story-route-skip" x="${x + 18}" y="${ogiY + 28}">${esc(TATEYAMA_SKIP)}</text>`);
  parts.push(`<text class="story-route-leg story-route-leg--skip" x="${x + 18}" y="${ogiY + 46}">路線巴士</text>`);
  parts.push(`<text class="story-route-detail story-route-detail--skip" x="${x + 18}" y="${ogiY + 62}">40分・18km</text>`);
  parts.push(`<circle class="story-route-dot story-route-dot--skip" cx="${x}" cy="${branchY}" r="7"></circle>`);
  parts.push(`<text class="story-route-stop story-route-stop--skip" x="${x + 18}" y="${branchY + 5}">信濃大町</text>`);
  parts.push(`<path class="story-route-line story-route-line--skip" d="M${x + 58} ${ogiY} H${naganoX} V${branchY - 10}"></path>`);
  parts.push(`<text class="story-route-leg story-route-leg--skip" x="${naganoX + 14}" y="${ogiY + 36}">特急巴士</text>`);
  parts.push(`<text class="story-route-detail story-route-detail--skip" x="${naganoX + 14}" y="${ogiY + 52}">100分・61km</text>`);
  parts.push(`<circle class="story-route-dot story-route-dot--skip" cx="${naganoX}" cy="${branchY}" r="7"></circle>`);
  parts.push(`<text class="story-route-stop story-route-stop--skip" x="${naganoX + 16}" y="${branchY + 5}">長野</text>`);
  const height = branchY + 44;
  return `<svg class="story-route-svg story-route-svg--narrow" viewBox="0 0 360 ${height}" role="img" aria-labelledby="tateyama-route-title-narrow tateyama-route-desc-narrow">
      <title id="tateyama-route-title-narrow">立山黑部阿爾卑斯路線圖</title>
      <desc id="tateyama-route-desc-narrow">${esc(TATEYAMA_ALT)}</desc>
      <rect class="story-route-bg" x="0" y="0" width="360" height="${height}" rx="12"></rect>
      ${parts.join('')}
    </svg>`;
}

/** Optional chapter figure. Only known diagram ids render; relatedPhotos stay free for later shots. */
export function diagramHtml(item) {
  if (item?.diagram !== 'tateyama-route') return '';
  return `<figure class="story-route" id="tateyama-route">
    ${tateyamaWideSvg()}
    ${tateyamaNarrowSvg()}
    <p class="story-route-note">${esc(TATEYAMA_NOTE)}</p>
    <p class="story-route-source">${esc(TATEYAMA_SOURCE)}</p>
    <figcaption class="story-route-credit">宇宙碎片製圖</figcaption>
  </figure>`;
}
