# ☕ Coffee Roulette — Requirements Document

> *"No more decision fatigue — let the roulette decide where you get your coffee!"*

---

## 1. Overview

**Coffee Roulette** is a single-page web app that randomly picks a nearby coffee shop for you and your officemate. It also provides full CRUD (Create, Read, Update, Delete) functionality so users can manage the list of coffee shops over time. Optionally, team members can rate each shop, and the roulette can use **weighted randomisation** based on those ratings — so better-rated spots come up more often.

---

## 2. Data Model

Each coffee shop entry has the following fields (based on `coffeshop.json`):

| Field         | Type              | Required | Description                                      |
|---------------|-------------------|----------|--------------------------------------------------|
| `id`          | `string`          | Yes      | Auto-generated unique identifier (UUID)          |
| `name`        | `string`          | Yes      | Name of the coffee shop                          |
| `location`    | `string`          | Yes      | Street address or landmark description           |
| `tags`        | `string[]`        | No       | Descriptive tags (e.g. "outdoor", "budget friendly") |
| `description` | `string`          | No       | Short description of the vibe / what to expect   |
| `ratings`     | `Rating[]`        | No       | Array of team-member ratings (see below)         |

#### Rating Object

| Field    | Type     | Required | Description                                 |
|----------|----------|----------|---------------------------------------------|
| `name`   | `string` | Yes      | Name of the team member who rated           |
| `score`  | `number` | Yes      | Rating from **1** (poor) to **5** (amazing) |

---

## 3. Functional Requirements

### 3.1 — Roulette / Randomizer (Core Feature)

| ID    | Requirement                                                                                           |
|-------|-------------------------------------------------------------------------------------------------------|
| R-01  | A prominent **"Spin"** button triggers the randomizer.                                                |
| R-02  | The roulette performs a visually engaging spin animation before landing on a result.                   |
| R-03  | The selected coffee shop's full details (name, location, tags, description) are displayed after spin.  |
| R-04  | Users can **re-spin** without refreshing the page.                                                    |
| R-05  | The roulette picks from the current list of coffee shops (reflects any CRUD changes immediately).      |
| R-06  | If the list has fewer than 2 entries, show a message prompting the user to add more shops.             |
| R-07  | A **toggle switch** lets users choose between **Uniform** (default) and **Weighted** random mode.     |
| R-08  | In **Weighted** mode, shops with higher average ratings have a proportionally higher chance of being picked. |
| R-09  | Shops with no ratings are treated as neutral (average weight) so they are not excluded in weighted mode.|

### 3.2 — Coffee Shop CRUD

| ID    | Requirement                                                                                           |
|-------|-------------------------------------------------------------------------------------------------------|
| C-01  | **Create** — Users can add a new coffee shop via a form with fields: name, location, tags, description.|
| C-02  | **Read** — A list/card view displays all coffee shops with their details.                              |
| C-03  | **Update** — Users can edit any existing coffee shop's details inline or via a modal form.             |
| C-04  | **Delete** — Users can remove a coffee shop, with a confirmation prompt before deletion.               |
| C-05  | Tags are entered as comma-separated values and stored as an array.                                     |
| C-06  | Form validation: `name` and `location` are required; show inline error messages.                       |
| C-07  | All changes persist in the browser's `localStorage` so data survives page refreshes.                   |

### 3.3 — Coffee Shop List / Browse

| ID    | Requirement                                                                                           |
|-------|-------------------------------------------------------------------------------------------------------|
| L-01  | All coffee shops are displayed as cards in a grid layout.                                              |
| L-02  | Each card shows the shop name, location, tags (as badges), and a truncated description.                |
| L-03  | Users can filter/search the list by name or tag.                                                       |
| L-04  | Each card displays the shop's **average rating** (stars) and the **number of ratings** received.       |

### 3.4 — Team Ratings (Optional Feature)

| ID    | Requirement                                                                                           |
|-------|-------------------------------------------------------------------------------------------------------|
| T-01  | Each coffee shop card has a **"Rate"** button that opens a rating form.                                |
| T-02  | The rating form asks for the team member's **name** and a **score** (1–5 stars).                      |
| T-03  | A team member can update their existing rating for a shop (matched by name).                           |
| T-04  | All individual ratings are visible on the shop's detail/expanded view.                                 |
| T-05  | Ratings are stored in `localStorage` alongside the coffee shop data.                                   |
| T-06  | This feature is **off by default** — users opt-in by toggling weighted mode on the roulette.           |

---

## 4. Non-Functional Requirements

| ID    | Requirement                                                                    |
|-------|--------------------------------------------------------------------------------|
| NF-01 | **Tech stack** — Pure HTML + CSS + vanilla JavaScript (no frameworks).          |
| NF-02 | **Responsive** — Works well on both desktop and mobile screens.                |
| NF-03 | **Design** — Modern, premium aesthetic with animations and dark-mode support.  |
| NF-04 | **Performance** — Instant load; no external API calls or backend required.     |
| NF-05 | **Data seeding** — On first load, import the 5 shops from `coffeshop.json`.    |
| NF-06 | **Accessibility** — Semantic HTML, keyboard navigable, sufficient contrast.    |
| NF-07 | **Deployment** — Must be deployable as a static site on **Netlify free tier**. |

---

## 5. UI / UX Outline

### Pages / Sections

The app is a **single page** with two main sections:

1. **Roulette Section** (hero area)
   - Large, animated spin button in the center
   - **Mode toggle**: Uniform / Weighted switch beside the spin button
   - Result card appears below/beside the button after spin
   - Re-spin button

2. **Coffee Shop List Section**
   - Search/filter bar
   - Grid of coffee shop cards
   - Each card shows **average star rating** and individual rating count
   - Each card has **Rate**, **Edit**, and **Delete** action buttons
   - "Add New" button opens a form (modal or slide-in panel)

### Design Direction

- Dark-themed background with warm coffee-toned accents (amber, brown, cream)
- Glassmorphism cards with subtle hover animations
- Smooth spin animation (slot-machine or wheel style)
- Tags displayed as rounded pill badges
- Google Font: **Inter** or **Outfit** for modern typography

---

## 6. File Structure (Proposed)

```
food-roulette/
├── index.html          # Main HTML page
├── style.css           # All styles
├── app.js              # Application logic (CRUD, roulette, rendering)
├── coffeshop.json      # Seed data (existing file)
└── README.md           # Project docs
```

---

## 7. User Flow

```mermaid
flowchart TD
    A[Open App] --> B{First visit?}
    B -- Yes --> C[Load seed data from coffeshop.json into localStorage]
    B -- No --> D[Load data from localStorage]
    C --> D
    D --> E[Render Roulette + Coffee Shop List]
    E --> F{User Action}
    F --> G[Spin Roulette] --> G1{Weighted mode?}
    G1 -- No --> H1[Uniform random pick] --> H[Show result] --> F
    G1 -- Yes --> H2[Weighted random pick by avg rating] --> H
    F --> I[Add Shop] --> J[Fill form & submit] --> K[Save to localStorage & re-render] --> F
    F --> L[Edit Shop] --> M[Modify form & submit] --> K
    F --> N[Delete Shop] --> O[Confirm & remove] --> K
    F --> P[Search / Filter] --> Q[Filter displayed cards] --> F
    F --> R[Rate Shop] --> S[Enter name & score] --> K
```

---

## 8. Acceptance Criteria

- [ ] Spinning the roulette randomly selects a coffee shop and displays its details with animation
- [ ] Users can add, view, edit, and delete coffee shops
- [ ] Data persists across page refreshes via `localStorage`
- [ ] Seed data from `coffeshop.json` loads on first visit
- [ ] Search/filter works by name and tags
- [ ] Team members can rate shops (1–5 stars) by entering their name
- [ ] A toggle switches the roulette between uniform and weighted random mode
- [ ] Weighted mode gives higher-rated shops a proportionally higher chance
- [ ] Shops with no ratings are still included in weighted mode (neutral weight)
- [ ] The app is fully responsive and visually polished
- [ ] No external frameworks or build tools required — opens directly in a browser
- [ ] App deploys successfully to Netlify free tier as a static site

---

## 9. Deployment

### Platform: Netlify (Free Tier)

Since the app is a pure static site (HTML + CSS + JS), it is fully compatible with Netlify's free tier.

| Item                  | Detail                                                                                   |
|-----------------------|------------------------------------------------------------------------------------------|
| **Method**            | Git-based deploy — connect the GitHub repo and Netlify auto-deploys on push to `main`.   |
| **Build command**     | *(none)* — no build step needed for a static site.                                       |
| **Publish directory** | `/` (repo root, since all files live at the top level).                                  |
| **Custom domain**     | Optional — Netlify provides a free `*.netlify.app` subdomain.                            |
| **HTTPS**             | Enabled automatically by Netlify.                                                        |

> [!NOTE]
> Because there is no backend, all user data lives in `localStorage` on the visitor's browser. Each user/browser has its own independent data. This is acceptable for a small-team office tool.
