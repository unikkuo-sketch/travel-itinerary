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
