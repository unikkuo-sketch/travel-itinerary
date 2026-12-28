import { getTripId, loadManifest, loadTrip } from './load-trip.js';
import { relatedElderSectionHtml, renderItinerary } from './render.js';
import { mountNav, initNavScroll } from './nav.js';
import { initMap } from './map.js';
import { icon } from './icons.js';
import { initPhotoLightbox } from './photo.js';
import { applyPageMeta, tripCanonicalUrl, tripOgImage, tripPageMeta } from './seo.js';

function initAppIcons() {
  document.querySelectorAll('.app-item[data-icon]').forEach((el) => {
    const slot = el.querySelector('.app-icon');
    if (slot) slot.innerHTML = icon(el.dataset.icon);
  });
}

function initTimelineAnimation() {
  const items = document.querySelectorAll('.timeline-item');
  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  items.forEach((item) => observer.observe(item));
}

// Prerendered pages already carry the section; this covers the dev server and legacy ?trip= shells.
async function mountRelatedElder(tripId) {
  if (document.getElementById('related-elder')) return;
  const { trips } = await loadManifest();
  const related = await Promise.all(
    trips
      .filter((t) => t.id !== tripId)
      .map(async (t) => ((await loadTrip(t.id)).elderGuide ? t : null))
  );
  document
    .getElementById('manhole-aside')
    ?.insertAdjacentHTML('beforebegin', relatedElderSectionHtml(related.filter(Boolean)));
}

function showError() {
  document.body.innerHTML = `
    <main class="main-content" style="padding:4rem 1rem;text-align:center">
      <h1>找不到這趟行程</h1>
      <p>連結可能已失效，或行程代碼有誤。</p>
      <p><a href="${import.meta.env.BASE_URL}">返回行程總覽</a></p>
    </main>`;
}

async function init() {
  const tripId = getTripId();
  if (!tripId) {
    window.location.replace(import.meta.env.BASE_URL);
    return;
  }

  try {
    const data = await loadTrip(tripId);
    const { meta } = data;

    const pageMeta = tripPageMeta(meta, 'trip');
    applyPageMeta({
      title: pageMeta.title,
      description: pageMeta.description,
      url: tripCanonicalUrl(tripId, 'trip'),
      image: tripOgImage(tripId, meta.cover?.src),
    });
    if (meta.theme) document.body.classList.add(`theme-${meta.theme}`);

    renderItinerary(data, tripId);
    // Cards are injected after the browser's first fragment scroll.
    let hashId = '';
    try {
      hashId = decodeURIComponent(location.hash.replace(/^#/, ''));
    } catch {
      hashId = '';
    }
    if (hashId) document.getElementById(hashId)?.scrollIntoView({ block: 'start' });
    mountNav(tripId, data.days);
    initMap(data.map);
    initNavScroll();
    initTimelineAnimation();
    initAppIcons();
    initPhotoLightbox();
    if (data.elderGuide) {
      mountRelatedElder(tripId).catch((err) => console.warn('related trips unavailable', err));
    }
  } catch {
    showError();
  }
}

init();
