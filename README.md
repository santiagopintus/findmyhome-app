# FindMyHome

> **Disclaimer:** This project is intended for **educational purposes only**. It was built to learn and practice web scraping, REST API design, and modern frontend development. It is not intended for commercial use or mass data collection.

A real-estate search aggregator for the Argentine market. Search, filter, and compare property listings from multiple popular websites — all in one place.

## Overview

FindMyHome pulls listings from popular Argentine real-estate portals and presents them in a unified, Airbnb-inspired UI. It consists of two parts: a Next.js frontend (this repo) and a companion FastAPI backend that handles scraping and data storage.

## Features

- **Unified feed** – browse listings from multiple sources in one scrollable grid or table view
- **Filters** – price range, rooms, neighborhood, surface area, mortgage-eligible, parking, balcony, and more
- **Sort** – by price, surface area, or date scraped
- **Favorites & hidden** – save or dismiss properties and revisit them anytime
- **URL submission** – paste a listing URL from any supported site to scrape it on demand
- **Batch search** – trigger a full scrape across all sources with a single action
- **Property detail page** – full image carousel, all listing fields, and a direct link to the original post
- **Dark mode** – light/dark theme toggle

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| UI library | React 19 |
| Carousel | Embla Carousel |
| Icons | Lucide React |
| Backend | FastAPI + MongoDB (see companion repo) |

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- The companion backend API running locally

### Install & run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

Create a `.env.local` file at the project root:

```env
NEXT_PUBLIC_BASE_URL=http://localhost:8000
```

## Project Structure

```
src/
  app/
    page.tsx                        # Home — property grid with filters and pagination
    add/page.tsx                    # Add properties via URL or batch search
    properties/[source]/[id]/
      page.tsx                      # Property detail view
  components/
    Header.tsx                      # Sticky navigation header
    PropertyCard.tsx                # Listing card with carousel and actions
    PropertyModal.tsx               # Full-detail modal
    PropertyTable.tsx               # Sortable table view with inline editing
    FilterBar.tsx                   # Filter and sort controls
    ImageCarousel.tsx               # Shared Embla carousel
    FlagPills.tsx                   # Feature tags (parking, balcony, etc.)
    PropertyDetails.tsx             # Shared details table
    SkeletonCard.tsx                # Loading skeleton
    EmptyState.tsx                  # Empty state component
    ThemeToggle.tsx                 # Light/dark toggle
  lib/
    api.ts                          # All API calls and data mapping
    constants.ts                    # Labels, colors, flags config
    formatters.ts                   # Currency and date formatters
  types/
    property.ts                     # TypeScript interfaces
```

## License

MIT
