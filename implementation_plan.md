# ☕ Coffee Roulette — Implementation Plan

Build the Coffee Roulette app in **3 incremental phases**, each delivering a usable, deployable slice of the product. Every phase ends with a working app that can be pushed to Netlify.

---

## Why Phases?

| Concern | Solution |
|---|---|
| Get value fast — the roulette is the core "pain solver" | Phase 1 ships it alone |
| CRUD is a larger surface; easier to polish once the foundation exists | Phase 2 builds on a stable base |
| Ratings + weighted mode is explicitly optional | Phase 3 adds it last, keeping scope tight |

---

## Phase 1 — Roulette + Foundation

> **Goal**: A beautiful, functional roulette page that loads the seed data and picks a random shop.

### Proposed Changes

#### Core Setup

#### [NEW] [index.html](file:///Users/ali/Projects/project_ali/learn/food-roulette/index.html)

- HTML skeleton with semantic structure (`<header>`, `<main>`, `<section>`)
- SEO meta tags (title, description, viewport)
- Link to `style.css`, defer `app.js`
- Google Font import (Inter or Outfit)
- Roulette section: spin button, result card container
- Coffee shop list section: placeholder grid (read-only cards, no CRUD controls yet)

#### [NEW] [style.css](file:///Users/ali/Projects/project_ali/learn/food-roulette/style.css)

- CSS custom properties for the design system (colors, spacing, radii, shadows)
- Dark theme with warm coffee-toned accents (amber `#D4A574`, brown `#3E2723`, cream `#FFF8E7`)
- Glassmorphism card styles (`backdrop-filter`, semi-transparent backgrounds)
- Spin button styling with pulse/glow idle animation
- Spin animation keyframes (slot-machine style shuffle)
- Result card entrance animation (fade + scale)
- Responsive grid layout for shop cards
- Tag pill badge styles
- Mobile breakpoints (`max-width: 768px`)

#### [NEW] [app.js](file:///Users/ali/Projects/project_ali/learn/food-roulette/app.js)

- **Data layer**
  - `loadShops()` — check `localStorage`; if empty, `fetch('coffeshop.json')` to seed, adding a UUID `id` to each entry
  - `saveShops(shops)` — persist to `localStorage`
  - `getShops()` — return parsed array from `localStorage`
- **Rendering**
  - `renderShopCards(shops)` — generate read-only card grid (name, location, tags as badges, description)
  - `renderResult(shop)` — show the selected shop in the result card with entrance animation
- **Roulette logic**
  - `pickRandom(shops)` — uniform random selection
  - `spin()` — trigger shuffle animation (rapidly cycle through names for ~2s), then call `pickRandom` and `renderResult`
- **Init**
  - `DOMContentLoaded` listener → `loadShops()` → `renderShopCards()` → attach spin button listener

#### Req Coverage

| Requirement | Status |
|---|---|
| R-01, R-02, R-03, R-04, R-05, R-06 | ✅ Implemented (uniform only) |
| R-07, R-08, R-09 | ⏳ Phase 3 |
| C-02 (Read) | ✅ Read-only cards |
| C-01, C-03, C-04, C-05, C-06, C-07 | ⏳ Phase 2 |
| L-01, L-02 | ✅ Implemented |
| L-03 | ⏳ Phase 2 |
| NF-01 through NF-07 | ✅ All met |

---

## Phase 2 — CRUD + Search

> **Goal**: Users can add, edit, delete coffee shops and search/filter the list.

### Proposed Changes

#### [MODIFY] [index.html](file:///Users/ali/Projects/project_ali/learn/food-roulette/index.html)

- Add search/filter input bar above the shop grid
- Add "＋ Add Coffee Shop" button
- Add modal/slide-in panel markup for the add/edit form (name, location, tags, description fields + save/cancel buttons)
- Add Edit and Delete buttons to each card template (will be rendered by JS)
- Add delete confirmation modal markup

#### [MODIFY] [style.css](file:///Users/ali/Projects/project_ali/learn/food-roulette/style.css)

- Modal overlay + glassmorphism modal panel styles
- Form field styles (inputs, labels, validation error states)
- Search bar styles
- Button variants (primary, danger, ghost)
- Card action button hover/focus states
- Modal open/close transitions (fade + slide)

#### [MODIFY] [app.js](file:///Users/ali/Projects/project_ali/learn/food-roulette/app.js)

- **CRUD operations**
  - `addShop(shopData)` — validate, generate UUID, push to array, `saveShops()`, re-render
  - `updateShop(id, shopData)` — find by id, merge changes, `saveShops()`, re-render
  - `deleteShop(id)` — confirm prompt, filter out, `saveShops()`, re-render
- **Form handling**
  - `openModal(mode, shop?)` — populate form for "add" or "edit" mode
  - `closeModal()` — reset form, hide modal
  - `validateForm()` — check required fields (name, location), return errors
  - `parseTags(input)` — split comma-separated string into trimmed array
- **Search / Filter**
  - `filterShops(query)` — case-insensitive match on name and tags
  - Attach `input` event listener on search bar → `filterShops()` → `renderShopCards(filtered)`
- **Updated rendering**
  - `renderShopCards()` now includes Edit/Delete action buttons on each card
  - Cards are re-rendered after every CRUD operation

#### Req Coverage

| Requirement | Status |
|---|---|
| C-01 through C-07 | ✅ All implemented |
| L-01 through L-03 | ✅ All implemented |

---

## Phase 3 — Team Ratings + Weighted Roulette

> **Goal**: Team members can rate shops, and the roulette supports weighted random mode.

### Proposed Changes

#### [MODIFY] [index.html](file:///Users/ali/Projects/project_ali/learn/food-roulette/index.html)

- Add Uniform / Weighted toggle switch beside the spin button
- Add "Rate" button to card template
- Add rating modal markup (name input + clickable 1–5 star selector)
- Add ratings display area inside card expanded view

#### [MODIFY] [style.css](file:///Users/ali/Projects/project_ali/learn/food-roulette/style.css)

- Toggle switch component styles (pill-shaped, on/off state)
- Star rating component (clickable stars, filled vs empty state, hover preview)
- Average rating display on cards (mini stars + count)
- Rating list styles inside expanded card view

#### [MODIFY] [app.js](file:///Users/ali/Projects/project_ali/learn/food-roulette/app.js)

- **Rating operations**
  - `rateShop(shopId, raterName, score)` — upsert into shop's `ratings[]` (match by `name`), save & re-render
  - `getAverageRating(shop)` — compute mean of `ratings[].score`, return `null` if no ratings
- **Weighted random**
  - `pickWeighted(shops)` — compute weight per shop from average rating (unrated shops get the global average as neutral weight); weighted random selection using cumulative probability
- **Updated roulette**
  - `spin()` now checks the toggle state; calls `pickRandom` or `pickWeighted` accordingly
- **Updated rendering**
  - Cards show average star rating + rating count
  - Rate button → opens rating modal
  - Expanded card view lists individual ratings

#### Req Coverage

| Requirement | Status |
|---|---|
| R-07, R-08, R-09 | ✅ Implemented |
| T-01 through T-06 | ✅ All implemented |
| L-04 | ✅ Implemented |

---

## File Structure (Final)

```
food-roulette/
├── index.html          # Main HTML page
├── style.css           # All styles
├── app.js              # Application logic
├── coffeshop.json      # Seed data (existing, unchanged)
└── README.md           # Project docs
```

> [!NOTE]
> Only 3 new files are created. `coffeshop.json` is read-only (used for seeding only). No build step, no `node_modules`, no framework — just static files ready for Netlify.

---

## Verification Plan

### Phase 1 Verification

We'll verify using the **browser subagent** to interact with the live app served locally:

1. **Serve the app locally**
   ```bash
   cd /Users/ali/Projects/project_ali/learn/food-roulette && npx -y serve .
   ```

2. **Browser tests** (via browser subagent)
   - Open `http://localhost:3000` and verify the page loads with 5 coffee shop cards
   - Click the Spin button and verify a result card animates into view with shop details
   - Click Spin multiple times to verify re-spin works and different results appear
   - Refresh the page and verify data persists (cards still show)
   - Resize browser to 375px width to check mobile responsiveness

### Phase 2 Verification

1. **Browser tests** (via browser subagent)
   - Click "Add Coffee Shop" → fill form → submit → verify new card appears in grid
   - Try submitting with empty name → verify validation error appears
   - Click Edit on a card → modify name → save → verify card updates
   - Click Delete on a card → confirm → verify card is removed
   - Type in search bar → verify cards filter by name
   - Type a tag name in search bar → verify cards filter by tag
   - Refresh → verify all changes persisted in `localStorage`

### Phase 3 Verification

1. **Browser tests** (via browser subagent)
   - Click Rate on a card → enter name "Ali" and select 5 stars → submit → verify rating appears
   - Rate the same card again as "Ali" with 3 stars → verify rating updated, not duplicated
   - Verify average star rating displays on card
   - Toggle to Weighted mode → spin multiple times → observe that higher-rated shops appear more frequently (qualitative check)
   - Toggle back to Uniform → spin → verify it still works normally

### Manual Verification (User)

After Phase 3 is complete:

1. Push to GitHub and connect the repo to Netlify
2. Verify the deployed site loads, spins, and persists data on the live `*.netlify.app` URL
