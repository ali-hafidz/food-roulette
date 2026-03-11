/* =============================================
   COFFEE ROULETTE — app.js
   Phase 1: Data Layer + Rendering + Roulette
   ============================================= */

'use strict';

const STORAGE_KEY = 'coffee_roulette_shops';
const SEED_URL    = 'coffeshop.json';

// ─── Data Layer ──────────────────────────────────────────────────────────────

/** Generate a simple UUID v4 */
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

/** Save shops array to localStorage */
function saveShops(shops) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(shops));
}

/** Read shops array from localStorage. Returns [] if nothing stored. */
function getShops() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

/**
 * On first visit, fetch coffeshop.json and seed localStorage.
 * Each entry gets a unique `id`. Returns the shops array.
 */
async function loadShops() {
  const existing = getShops();
  if (existing.length > 0) return existing;

  try {
    const res = await fetch(SEED_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const shops = raw.map(s => ({
      id:          uuid(),
      name:        s.name        || '',
      location:    s.location    || '',
      tags:        Array.isArray(s.tags) ? s.tags : [],
      description: s.description || '',
      ratings:     [],
    }));
    saveShops(shops);
    return shops;
  } catch (err) {
    console.error('[CoffeeRoulette] Failed to load seed data:', err);
    return [];
  }
}

// ─── Rendering ───────────────────────────────────────────────────────────────

/** Build a tag pill element */
function buildTag(text) {
  const span = document.createElement('span');
  span.className = 'tag';
  span.textContent = text;
  return span;
}

/** Render a single shop card (read-only, Phase 1) */
function buildShopCard(shop) {
  const card = document.createElement('article');
  card.className = 'shop-card';
  card.dataset.id = shop.id;

  // Name
  const name = document.createElement('h3');
  name.className = 'shop-card-name';
  name.textContent = shop.name;

  // Location
  const location = document.createElement('p');
  location.className = 'shop-card-location';
  location.innerHTML = `<span>📍</span><span>${shop.location}</span>`;

  // Tags
  const tagsWrap = document.createElement('div');
  tagsWrap.className = 'shop-card-tags';
  (shop.tags || []).forEach(t => tagsWrap.appendChild(buildTag(t)));

  // Description
  const desc = document.createElement('p');
  desc.className = 'shop-card-description';
  desc.textContent = shop.description;

  card.append(name, location, tagsWrap, desc);
  return card;
}

/** Render all shop cards into the grid */
function renderShopCards(shops) {
  const grid  = document.getElementById('shop-grid');
  const count = document.getElementById('shop-count');

  grid.innerHTML = '';
  shops.forEach((shop, i) => {
    const card = buildShopCard(shop);
    // stagger entrance animation
    card.style.animationDelay = `${i * 60}ms`;
    grid.appendChild(card);
  });

  count.textContent = `${shops.length} shop${shops.length !== 1 ? 's' : ''}`;
}

/** Populate and reveal the result card */
function renderResult(shop) {
  document.getElementById('result-name').textContent        = shop.name;
  document.getElementById('result-location-text').textContent = shop.location;

  const tagsEl = document.getElementById('result-tags');
  tagsEl.innerHTML = '';
  (shop.tags || []).forEach(t => tagsEl.appendChild(buildTag(t)));

  document.getElementById('result-description').textContent = shop.description;

  const card = document.getElementById('result-card');
  // Re-trigger animation by cloning
  card.classList.remove('hidden');
  card.style.animation = 'none';
  requestAnimationFrame(() => {
    card.style.animation = '';
  });
}

// ─── Roulette Logic ──────────────────────────────────────────────────────────

const SPIN_DURATION_MS = 2200; // total shuffle time
const TICK_INTERVAL_MS = 80;   // how fast names flash during shuffle

let isSpinning = false;

/** Uniform random pick */
function pickRandom(shops) {
  return shops[Math.floor(Math.random() * shops.length)];
}

/** Short shuffle ticker animation, then reveal result */
function spin(shops) {
  if (isSpinning) return;
  isSpinning = true;

  const spinBtn  = document.getElementById('spin-btn');
  const ticker   = document.getElementById('ticker-wrap');
  const tickerTxt= document.getElementById('ticker-text');

  // UI state: spinning
  spinBtn.disabled = true;
  spinBtn.classList.add('spinning');
  ticker.classList.add('spinning');
  document.getElementById('result-card').classList.add('hidden');

  const chosen = pickRandom(shops);
  let elapsed  = 0;

  const interval = setInterval(() => {
    const temp = pickRandom(shops);
    tickerTxt.style.opacity = '0.4';
    setTimeout(() => {
      tickerTxt.textContent    = temp.name;
      tickerTxt.style.opacity  = '1';
    }, TICK_INTERVAL_MS / 2);

    elapsed += TICK_INTERVAL_MS;
    if (elapsed >= SPIN_DURATION_MS) {
      clearInterval(interval);

      // Final snap to chosen
      tickerTxt.textContent   = chosen.name;
      tickerTxt.style.opacity = '1';
      ticker.classList.remove('spinning');
      spinBtn.disabled = false;
      spinBtn.classList.remove('spinning');
      isSpinning = false;

      renderResult(chosen);
    }
  }, TICK_INTERVAL_MS);
}

// ─── Init ────────────────────────────────────────────────────────────────────

async function init() {
  const shops = await loadShops();

  // Render list
  renderShopCards(shops);

  const spinBtn   = document.getElementById('spin-btn');
  const respinBtn = document.getElementById('respin-btn');
  const emptyWarn = document.getElementById('empty-warning');

  if (shops.length < 2) {
    spinBtn.disabled = true;
    emptyWarn.classList.remove('hidden');
    return;
  }

  // Initial ticker prompt
  document.getElementById('ticker-text').textContent = 'Press Spin!';

  // Spin button
  spinBtn.addEventListener('click', () => spin(shops));

  // Re-spin button (inside result card)
  respinBtn.addEventListener('click', () => spin(shops));
}

document.addEventListener('DOMContentLoaded', init);
