# Menulita — Project Overview

Digital menu SaaS for cafés/restaurants (Persian-first, RTL). Each venue gets a subdomain (`<username>.menulita.ir`); customers browse the menu and leave ratings, owners manage content in a dashboard. This repo is **frontend only** — it talks to a separate Laravel REST API.

## Stack

| Area | Choice |
|---|---|
| Framework | Next.js 15.1 (App Router), React 19, TypeScript (strict) |
| Styling/UI | Tailwind 3, shadcn/ui (Radix), vaul (drawers), lucide + tabler icons |
| State | zustand (stores), SWR (dashboard lists) |
| HTTP | axios via custom `useRequest` hook |
| i18n | next-intl, locales `fa` (default) / `en`, `messages/*.json` |
| Forms | react-hook-form + zod (`src/lib/utils/schemas.ts`) |
| Misc | leaflet map, recharts, embla/swiper carousels, framer-motion + gsap + `motion`, jalali date libs, @tanstack/react-table, next-themes |
| Deploy | Dockerfile (node 22 alpine, arvancloud mirror), docker-compose, pm2 `ecosystem.config.js`, pnpm 10 |

## Routes (`src/app/[locale]/`)

- `/` — **FirstPage**: derives venue username from `window.location.hostname.split(".")[0]`, calls `GET /home/menu_types?username=`, shares the result through `VenueProvider`, shows cafe/restaurant chooser.
- `/caffe-menu`, `/restaurant-menu` — public menu: Banner (category chips) → `Main` sections per category (cards, recommended items, dialog on desktop / drawer on mobile) → CustomerReview → map. The browser requests `/home/menu_types` and `/home/menu_items` in parallel via `usePublicMenu.ts`. Both use the hostname’s first label as `username`, with `menu_type=1` for café items and `menu_type=2` for restaurant items.
- `/login` — wrapped by `WithoutAuthMiddleware`.
- `/dashboard/*` (admin panel, `WithAuthMiddleware`): main stats/charts, `items`, `categories`, `user-management`, `customer-review`, `settings`.

## Architecture notes

- **Two separate user stores** (confusing names):
  - `components/VenueProvider.tsx` → the venue shown to customers.
  - `lib/utils/userStore.ts` → the *logged-in admin* + JWT (`sessionStorage["_token"]`), `initialize()` run by `InitUser` in the root layout.
- **`useRequest`** (`lib/hooks/useRequest.tsx`): axios wrapper that adds Bearer token, shows pending/error/success toasts (`ToastStore` + `core/components/notifications`), clears token on 401. Returns a promise that **never rejects** (errors are swallowed → callers' `catch` never runs).
- API URLs are in `lib/utils/apiRoutes.ts`, built from `NEXT_PUBLIC_API_URL`. Login, profile, dashboard and logout requests go directly from the browser to Laravel. Laravel must allow the frontend origin, Authorization and Content-Type headers, and the required methods via CORS. Use HTTPS for the API when serving the frontend over HTTPS.
- Create/Edit forms are duplicated per viewport: `Dialog*` vs `Drawer*` variants for items, categories, reviews, recommended items.
- Edit flows use extra zustand stores (`useEditItemStore`, `useEditCategoryStore`) + `useGetEdit*` hooks.
- `middleware.ts` is only the next-intl locale middleware (`localeDetection: false`); **auth is entirely client-side**.
- Dashboard "menu type" (cafe vs restaurant) is kept in `localStorage["menu_type"]`; public menu stashes category names in `localStorage["banner"]`.

## Issues / tech debt found while reading

**Correctness / robustness**
1. `userStore.ts` reads `localStorage` at module scope (`token: localStorage.getItem(...)`) and `useCategories`/`useFoods` call it during render → SSR-unsafe; works only by luck of client-only paths. Use zustand `persist` or read in an effect.
2. `useRequest` swallows errors (promise only resolves) and mutates a shared `_options` closure across calls (`_options = {..._options, ...options}`) → per-call options leak into later calls. Callers then do `res.data` on `undefined` on failure.
3. Auth token in `sessionStorage` (XSS-readable); guards are client-only, so dashboard HTML/JS is served to anyone. Prefer httpOnly cookie + middleware check.
4. Login `password` zod: `.min(6).max(10)` — odd cap, weakens passwords.
5. Venue resolved from `hostname.split(".")[0]` → breaks on `localhost`, `www.`, and custom domains.
6. `useGetCoffee` hard-codes `menu_type=1`; `useMenuStore` file is named `"useMenuStore .ts"` (trailing space in filename!) and imported with the space.
7. `UserMiddleware` shows hard-coded Persian strings instead of i18n; `userStore.changeUserLanguage` writes `user_language` that isn't in the `User` type.
8. `README` is Persian boilerplate with placeholder clone URL; `.env.local.example` URL has no scheme (`laravel:80/api`).

**Performance / bundle**
- Three animation libs (`framer-motion`, `motion`, `gsap`) — `motion` and `framer-motion` are the same library; pick one (probably drop gsap too).
- Two carousel libs (`embla` via shadcn, `swiper`), two icon libs (`lucide`, `tabler`), two date stacks (`date-fns-jalali`, `jalali-moment`, plus `react-multi-date-picker`).
- `pm2` is a runtime dependency; unused when running via Docker. `styled-jsx` listed explicitly (Next already ships it).
- Whole public menu is client-rendered (`"use client"` + effect fetch + loading spinner) — no SSR/ISR, poor first paint and SEO for something that is essentially static per venue. Biggest win: fetch menu in a server component with `revalidate`.
- Fetching the same menu twice-ish (FirstPage venue fetch, then menu fetch) with `useEffect` instead of SWR/React Query; `console.log`s and several `@ts-ignore` / `@ts-expect-error` hide typing gaps (`useFoods`, `useCategories`, `FirstPage`, `next.config.ts`).
- `next.config.ts` image `remotePatterns` hard-code an IP (`37.152.179.23`) and plain-http hosts.
- Docker: runner copies full `node_modules` + `.next` (no `output: "standalone"`), installs pnpm again; ~2× larger than needed. `docker-compose.yml` both lists `environment` and `env_file`. NEXT_PUBLIC_* vars are baked at **build** time, so compose runtime env does nothing.

**Maintainability**
- Dialog/Drawer duplication (~2× code in 6+ components) → one responsive wrapper (`use-media-query` hook already exists).
- Loose typing of API responses; `Food`/`Category` types redefined in several hooks.
- Inconsistent naming (`caffe`/`cafe`, `FirstPage` vs `Main`), folders `core/` vs `lib/` vs `hooks/` overlap.
- No tests, no CI. Large generated `ui/sidebar.tsx` (651 lines) is fine as shadcn code.
- Dashboard sidebar icons look arbitrary (Calendar for "items", Inbox for "profile").
- `.idea/` committed.

## Suggested roadmap

1. **Housekeeping**: upgrade deps (Next 15.5/16, eslint-config-next version matches next), remove unused deps (`pm2`, `motion` *or* `framer-motion`, `gsap`, one icon lib, one date lib), rename `useMenuStore .ts`, un-commit `.idea`, fix `.env` example, rewrite README.
2. **Data layer**: replace `useRequest` with a thin axios instance + interceptors (auth header, 401 handling) and SWR/TanStack Query; typed API client with shared types; toasts at call sites (or in a mutation helper), real promise rejections.
3. **Auth**: token → httpOnly cookie, check in Next `middleware.ts`/server layout.
4. **Public menu performance**: server-render menu per venue (resolve venue from `Host` header in middleware), ISR/tag revalidation, `next/image` sizing, lazy-load map/review.
5. **Customization / theming**: per-venue theme (colors, logo `icon`/`icon_dark` already exist on the venue model), CSS variables driven from API; en/fa content fields (`name` vs `name_fa` exist but unused); multi-menu-type instead of hard-coded `1`.
6. **De-duplicate** Dialog/Drawer pairs into one responsive component.
7. **Deploy**: `output: "standalone"`, multi-stage slim image, build args for `NEXT_PUBLIC_*`, drop pm2 file or Docker (pick one).
8. **Quality**: tighten ESLint (no-explicit-any, no-console), add a couple of Playwright smoke tests (menu loads, login).

## Questions for you

- Do you control the Laravel API (can we change auth/response shapes)?
- What does "customize better" mean — per-venue branding/themes, more menu types, new features (orders, QR codes, multi-language content)?
- Keep Docker, pm2, or both for deployment?
