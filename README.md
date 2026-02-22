# Encontremos Casa

A modern real-estate search aggregator for Argentina, inspired by the Trivago model applied to property listings. Search and compare houses, apartments, and more from multiple major platforms — all in one place.

## Overview

Encontremos Casa pulls listings from Argentina's biggest real-estate portals and presents them in a unified, Airbnb-style UI. Users never need to jump between tabs again.

**Supported sources**

| Source | URL |
|---|---|
| ZonaProp | zonaprop.com.ar |
| properati | properati.com.ar |
| ArgenProp | argenprop.com |
| RE/MAX | remax.com.ar |

## Features

- **Unified feed** – browse thousands of listings from all sources in one scrollable grid
- **Filters** – price range, ambientes (rooms), neighborhood, surface area, mortgage-eligible, parking, balcony, and more
- **Sort** – by price, surface area, date scraped
- **Favorites** – save properties and revisit them at any time
- **URL submission** – paste a listing URL from any supported site; the backend scrapes it and adds it to the database so it appears in your favorites
- **Fresh data** – each card shows when it was last scraped

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI library | React 19 |
| Carousel | Embla Carousel |
| Icons | Lucide React |
| Backend | Separate scraping API (see [backend repo](#)) |

## Property Data Model

Each listing follows a standardized `PropertyCard` shape:

```ts
interface PropertyCard {
  id: string;
  title: string | null;
  priceUsd: number | null;
  expenses: number | null;        // monthly building expenses in ARS
  images: string[];
  url: string;
  source: "argenprop" | "zonaprop" | "remax" | "properati";
  scrapedAt: string;              // ISO 8601
  location: Location;
  details: Details;               // rooms, bedrooms, bathrooms, surface
  flags: Flags;                   // aptoCredito, balcon, cochera, etc.
  description: string | null;
}
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm / yarn / pnpm
- Backend API running (see backend repo)

### Install & run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

Create a `.env.local` file at the project root:

```env
# Base URL of the scraping/data backend
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Project Structure

```
app/
├── components/
│   ├── Header.tsx          # Top navigation bar
│   └── PropertyCard.tsx    # Listing card with image carousel
├── types/
│   └── property.ts         # Shared TypeScript interfaces
├── favorites/              # Favorites page (TODO)
├── agregar/                # URL submission page (TODO)
├── globals.css
├── layout.tsx
└── page.tsx                # Home / search results
```

## Roadmap

- [ ] Search bar with location autocomplete
- [ ] Filter sidebar / drawer
- [ ] Sort dropdown
- [ ] Property detail page
- [ ] Favorites page with local persistence
- [ ] URL submission form with scraping status feedback
- [ ] Map view (Mapbox / Leaflet)
- [ ] Infinite scroll / pagination

## License

MIT
