# CLAUDE.md — encontremos-casa-app (Frontend)

Next.js frontend for the Encontremos Casa property aggregator.

## What This Repo Does

Displays properties scraped from Argentine real estate sites (ArgenProp, ZonaProp, RE/MAX, MercadoLibre) in a card grid. Lets users filter listings, mark favorites, and trigger scraping of new properties via URL or batch search. Consumes the FastAPI backend at `http://localhost:8000`.

## Tech Stack

- **Framework:** Next.js 16.1.6 (App Router)
- **Language:** TypeScript 5
- **UI library:** React 19.2.3
- **Styling:** Tailwind CSS 4
- **Icons:** lucide-react
- **Carousel:** embla-carousel-react
- **Package manager:** npm

## Running the Project

```bash
# Install dependencies
npm install

# Start dev server (uses Turbopack)
npm run dev
# App available at http://localhost:3000

# Build for production
npm run build

# Lint
npm run lint
```

The backend (`encontremos-casa`) must be running at `http://localhost:8000` for the app to work.

## Key Conventions

- **API base URL is hardcoded** to `http://localhost:8000` in `app/lib/api.ts`. All API calls go through the functions in that file — never fetch directly from components.
- **Field mapping:** the API uses Spanish camelCase (`titulo`, `precioUsd`, `fuente`, `extraidoEn`, `imagenes`, `ubicacion`, `detalles`, `flags`). The `mapProperty()` function in `app/lib/api.ts` converts them to English camelCase for the frontend types. Always use the frontend type names inside components.
- **"use client" on interactive components.** Pages that use state or effects must declare `"use client"` at the top.
- **Image domains are whitelisted** in `next.config.ts`. If a new scraper source is added, its CDN domain must be added there.
- **No environment files.** The API URL is hardcoded; there is no `.env.local`.

## Project Layout

```
app/
  layout.tsx            # Root layout (metadata, Geist fonts)
  page.tsx              # / — property grid with filters, pagination, favorites tab
  globals.css           # Tailwind + CSS custom properties
  add/
    page.tsx            # /add — two-tab: single URL scrape + batch search
  components/
    Header.tsx          # Sticky header with nav
    Footer.tsx          # Footer with nav + copyright
    PropertyCard.tsx    # Card with carousel, favorite toggle, flag pills
    FilterBar.tsx       # Filter form (barrio, fuente, precio, ambientes)
    SkeletonCard.tsx    # Loading skeleton matching card dimensions
  lib/
    api.ts              # All API calls + mapProperty() type mapper
  types/
    property.ts         # TypeScript interfaces (PropertyCard, Location, Details, Flags)
public/                 # Static assets
```

## Routes

| Route | Description |
|-------|-------------|
| `/` | Property listing grid. Supports tab toggle (Todas / Favoritas), filter bar, pagination. FAB in bottom-right navigates to `/add`. |
| `/add` | Add properties. Tab 1: paste a single URL → `POST /scrape`. Tab 2: batch search form → `POST /scrape/batch` (shows animated loading + results split by new vs. updated). |
| `/properties/[fuente]/[id]` | Property details page. Full carousel, all fields, characteristics list, favorite toggle, "Ver en [Source] →" CTA. Marks property as visited on load. |

## API Functions (`app/lib/api.ts`)

| Function | Endpoint | Description |
|----------|----------|-------------|
| `getProperties(filters)` | `GET /properties` | Paginated list with all filter params |
| `getProperty(source, id)` | `GET /properties/{fuente}/{id}` | Fetch single property |
| `scrapeProperty(url)` | `POST /scrape` | Single URL on-demand scrape |
| `scrapeBatch(params, signal)` | `POST /scrape/batch` | Run all 4 scrapers (~60-120s) |
| `toggleFavourite(source, id, favorito)` | `PATCH /properties/{fuente}/{id}/favourite` | Toggle favorite |
| `markVisited(source, id)` | `PATCH /properties/{fuente}/{id}/visited` | Mark as visited (fire-and-forget) |

## TypeScript Types (`app/types/property.ts`)

```typescript
PropertyCard { id, title, priceUsd, expenses, images, url, source, scrapedAt, location, details, flags, description, caracteristicas, favorito, visitado }
Location     { barrio, direccion, ciudad, coordenadas }
Details      { ambientes, dormitorios, banos, superficieTotal, superficieCubierta }
Flags        { porEscalera, balcon, enConstruccion, aptoCredito, cochera }
```

`source` is one of: `"argenprop" | "zonaprop" | "remax" | "meli"`

## Styling

- **Primary color:** `#FF385C` (Airbnb-like red) — buttons, active states, favorite heart
- **Card background:** `#f7f6f2` (warm beige)
- **Source badge colors:** argenprop `#E63946`, zonaprop `#2563EB`, remax `#DC2626`, meli `#F59E0B`
- **Flag pill colors:** aptoCredito `#2563EB`, cochera `#7C3AED`, balcon `#059669`, enConstruccion `#D97706`, porEscalera `#6B7280`

## Component Notes

- **PropertyCard** does optimistic updates for the favorite toggle: heart flips immediately and reverts on API error (shows error toast).
- **FilterBar** is a controlled form; submitting triggers a new `getProperties()` call resetting to page 1.
- **`/add` batch tab** shows a fake progress bar filling to 90% over 90s to communicate the long wait time.
- **Null fields are never rendered** — omit the row/element if the value is null/undefined.
- **Relative date formatting** for `scrapedAt`: "hoy", "ayer", "hace N días", etc.

## Companion Repo

Backend: `../encontremos-casa` (Python, FastAPI, MongoDB)

See `../encontremos-casa/BACKEND_DOCS.md` for the full API reference and pipeline docs.
