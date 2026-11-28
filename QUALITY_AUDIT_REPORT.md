# ClearAir Saathi — Technical & Quality Audit Report

**Date:** 2026-11-28  
**Project:** ClearAir Saathi (*"Every Breath Matters. Every Choice Counts."*)  
**Overall Assessment:** **Production-Ready for Competition Demo** (Type-safe, code-split, rate-limited, sanitized, and backed by 18 passing automated tests).

---

## 1. Project Architecture Reviewed

- **Frontend:** React 19 + TypeScript + Vite 7 + Tailwind CSS v4 + Recharts + Lucide Icons (`src/`).
  - Global state in `src/context/AppContext.tsx` (persisted user preferences, AQI state, routine, indoor checklist, impact, social users, notifications).
  - Lazy-loaded page architecture in `src/App.tsx` wrapped in `ErrorBoundary`.
- **Backend:** Node.js + Express (`server/index.js`, `server/routes/socialRoutes.js`) with modular services:
  - `server/cpcb.js` & `server/services/aqiService.js` (Indian CPCB NAQI 0–500 engine + WAQI/OpenAQ v3 + Demo Mode)
  - `server/services/geminiService.js` (AI Smog Assistant, Routine Generator, News Explainer, Content Assistant)
  - `server/services/newsService.js` (GNews/NewsAPI + Sample News fallback)
  - `server/services/travelService.js` (Google Maps Distance Matrix + Corridor Estimator)
  - `server/db/socialStore.js` (Persistent JSON datastore in `server/data/social-db.json`)

---

## 2. Issues Discovered (Prioritized)

| Severity | Area | Issue Found |
| :--- | :--- | :--- |
| **Critical** | Backend Authorization | Mutation routes (`PATCH /api/users/:id`, `DELETE /api/posts/:id`, `GET /api/messages`, `PATCH /api/reports/:id/status`) lacked caller identity & ownership/moderator verification. |
| **High** | Security / Rate Limiting | AI and write endpoints (`/api/chat`, `/api/news/explain`, `/api/posts`, `/api/messages`) had no rate limiting. |
| **High** | File Upload & XSS | Image URLs/uploads were not validated for safe `https://` or `data:image/*` MIME types and size limits; user text was not stripped of HTML brackets. |
| **High** | Social CRUD Completeness | Missing post editing (`PATCH /api/posts/:id`) and comment editing/deletion (`PATCH`/`DELETE /api/posts/:id/comments/:commentId`). |
| **Medium** | Performance | Initial JS bundle was `829.73 kB` (single chunk) and search inputs triggered immediate fetches without debouncing. |
| **Medium** | Code Duplication | Duplicate `FileReader` logic across 3 components and repeated array-toggle logic across 4 backend routes. |
| **Medium** | Testing Coverage | No frontend component/UI test framework (`Vitest` / React Testing Library) was configured. |
| **Low** | Accessibility | Missing global `:focus-visible` keyboard outline rules across interactive controls. |

---

## 3. Issues Fixed

1. **Session & Ownership Authorization (`server/utils/security.js`, `server/routes/socialRoutes.js`)**:
   - Added `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, and `/api/auth/session` with HMAC-SHA256 signed session tokens.
   - Enforced ownership checks on profile updates, post edits/deletions, comment edits/deletions, private message reads/sends, and moderator-only report status/moderation routes.
2. **Post & Comment Edit/Delete (`server/routes/socialRoutes.js`, `src/components/PostCard.tsx`)**:
   - Added `PATCH /api/posts/:id`, `PATCH /api/posts/:id/comments/:commentId`, and `DELETE /api/posts/:id/comments/:commentId` with matching UI controls for authors.
3. **Code Deduplication (`src/utils/file.ts`, `server/routes/socialRoutes.js`)**:
   - Extracted `readImageFileAsDataUrl(file, maxMb)` with a 2 MB guard and `toggleArrayItem(arr, value)` on the backend.
4. **Error Resilience (`src/components/ErrorBoundary.tsx`)**:
   - Wrapped the lazy router in an `ErrorBoundary` with a recovery action.

---

## 4. Security Improvements

- **Rate Limiting (`server/middleware/rateLimit.js`)**: Added sliding-window rate limiters (`25 req/min` on AI routes, `40 req/min` on social write routes).
- **Upload Validation (`validateImageInput`)**: Restricts images to `https://` URLs or base64 `png|jpeg|jpg|webp|gif` data URIs under ~2.5 MB; blocks `javascript:` and `data:text/html` payloads.
- **Input Sanitization (`sanitizePlainText`)**: Strips `<` and `>` from user-submitted posts, comments, stories, messages, and reports.
- **Secret Protection**: All API keys (`GEMINI_API_KEY`, `WAQI_API_TOKEN`, `OPENAQ_API_KEY`, `GNEWS_API_KEY`, `NEWSAPI_KEY`, `GOOGLE_MAPS_API_KEY`) remain strictly server-side.

---

## 5. Performance Improvements

- **Route-Level Code Splitting (`src/App.tsx`)**: Lazy-loaded all 19 page modules via `React.lazy` + `Suspense`.
- **Vendor Chunking (`vite.config.ts`)**: Split `recharts` (`vendor-charts`) and `lucide-react` (`vendor-icons`).
- **Bundle Size Reduction**: Main entry JS dropped from **829.73 kB** to **253.48 kB** (`77.39 kB` gzipped), eliminating all Vite chunk-size warnings.
- **Debounced Search (`src/pages/FeedPage.tsx`)**: Added 280 ms debounce on Explore search queries.
- **News Deduplication & Pagination (`server/services/newsService.js`)**: Added title/URL deduplication and `page`/`limit` pagination.

---

## 6. Accessibility Improvements

- Added global `focus-visible` keyboard outlines in `src/index.css`.
- Added `aria-label` attributes to icon-only controls (sidebar toggle, mobile menu, notifications, theme toggle, delete comment, post options).
- Maintained semantic `<header>`, `<aside>`, `<main>`, and `<nav>` landmarks.

---

## 7. Tests Created & Executed

### Commands Executed
```bash
npm run typecheck
npm test
npm run test:ui
npm run build
```

### Results
- **`npm run typecheck`** (`tsc --noEmit`): **Passed** (0 errors).
- **`npm test`** (`node --test tests/*.test.js`): **13/13 Passed** (`219.66 ms`)
  - `tests/cpcb.test.js` (4 tests): CPCB sub-index breakpoints, 6 categories, Demo Mode labeling, Travel CO₂ estimates.
  - `tests/api.test.js` (5 tests): AQI service, Gemini 7-part chat format, 4-period routine generator, News + AI Explainer + Content Assistant, seeded social store.
  - `tests/security.test.js` (4 tests): HMAC token tampering rejection, image upload scheme validation, HTML sanitization, news pagination/deduplication.
- **`npm run test:ui`** (`vitest run`, `src/test/app.test.tsx`): **5/5 Passed** (`551 ms`)
  - Dashboard rendering & Direct Impact cards, Indoor Air Quality filtering & ozone warning, Travel Green form validation, Learn & Explore interactive quiz scoring, ErrorBoundary crash recovery.
- **`npm run build`** (`tsc -b && vite build`): **Passed** (`8.68 s`, 0 errors, 0 warnings).

---

## 8. Tests Blocked by External Dependencies

The following live external API paths could not be tested against live third-party servers because no live API credentials are configured in `.env` (verified instead via Demo/Sample Mode fallbacks):
- **Live Gemini API** (`GEMINI_API_KEY` not set) — **Blocked (External Key)**; Demo structured advisor & news explainer tested and passing.
- **Live WAQI / OpenAQ v3** (`WAQI_API_TOKEN` / `OPENAQ_API_KEY` not set) — **Blocked (External Key)**; Demo CPCB dataset tested and passing.
- **Live GNews / NewsAPI** (`GNEWS_API_KEY` / `NEWSAPI_KEY` not set) — **Blocked (External Key)**; Sample News feed tested and passing.
- **Live Google Maps Distance Matrix** (`GOOGLE_MAPS_API_KEY` not set) — **Blocked (External Key)**; Corridor distance estimator tested and passing.

---

## 9. Remaining Issues & Recommended Next Steps

- **E2E Browser Suite (Playwright)**: Not installed in this cycle to avoid heavy browser binary downloads; recommended before production launch to automate viewport checks (320px–1440px).
- **Production Database**: Currently uses persistent local JSON (`server/data/social-db.json`); migrate to PostgreSQL/Supabase when scaling beyond single-instance demo deployment.
- **Live Keys**: Add `GEMINI_API_KEY`, `WAQI_API_TOKEN`, and `GNEWS_API_KEY` to `.env` for live competition judging.
