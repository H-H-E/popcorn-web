# Popcorn Web - Implementation Plan

A modern browser-based Popcorn Time using Next.js 14, React Server Components, and the original YTS/TV APIs.

## Project Structure

```
popcorn-web/
├── app/
│   ├── layout.tsx              # Root layout with nav
│   ├── globals.css             # Theme variables
│   ├── page.tsx                # Redirect to /movies
│   ├── movies/
│   │   └── page.tsx            # Movies tab (RSC)
│   ├── series/
│   │   └── page.tsx            # Series tab (RSC)
│   ├── watch/
│   │   └── [id]/
│   │       └── page.tsx        # Detail + player
│   └── api/
│       ├── movies/route.ts     # YTS proxy
│       └── series/route.ts     # TV API proxy
├── components/
│   ├── browser/
│   │   ├── Card.tsx            # Movie/show poster card
│   │   ├── Grid.tsx            # Responsive grid
│   │   └── FilterBar.tsx       # Genre/quality/sort
│   └── player/
│       └── VideoPlayer.tsx     # WebTorrent + video
├── lib/
│   └── providers/
│       ├── yts.ts              # YTS API client
│       └── tv.ts               # TV API client
├── types/
│   └── index.ts                # Shared types
└── public/
    └── themes/
```

## Implementation Phases

### Phase 1: Foundation (1-2 days)

**Setup**
- [ ] Initialize Next.js 14 with App Router
- [ ] Configure Tailwind CSS with custom theme
- [ ] Add shadcn/ui components (button, card, select, dialog)
- [ ] Create type definitions matching original API responses

**Key Decisions**
- Use React Server Components for data fetching (caching built-in)
- Keep WebTorrent client-side only ('use client')
- Match original UI layout: dark theme, poster grid, filters

**Files to Create**
```
package.json (dependencies)
next.config.js
app/layout.tsx
app/globals.css (CSS variables for theming)
types/index.ts
```

### Phase 2: API Layer (1 day)

**Server Routes**
- [ ] `/api/movies` - Proxy YTS API with params
- [ ] `/api/series` - Proxy TV API with params
- [ ] Add caching headers (1 hour for listings)

**Provider Clients**
- [ ] Port `yts.js` logic to TypeScript
- [ ] Port `tv.js` logic to TypeScript
- [ ] Keep same query param formatting as original

**Files**
```
lib/providers/yts.ts
lib/providers/tv.ts
lib/providers/generic.ts (base fetch with failover)
app/api/movies/route.ts
app/api/series/route.ts
```

### Phase 3: Browser UI (2 days)

**Components**
- [ ] `FilterBar` - Genre select, quality select, sort select
- [ ] `Card` - Poster image, title, year, rating badge
- [ ] `Grid` - Responsive CSS grid, loading skeleton

**Pages**
- [ ] `/movies` - Server fetch + render grid
- [ ] `/series` - Server fetch + render grid
- [ ] URL-based filter state (?genre=action&sort=rating)

**Design Match**
- Dark background (#1a1a1a)
- Poster aspect ratio 2:3
- Hover: scale 1.05, show play icon
- Filter bar: sticky top, same dropdown style

**Files**
```
components/browser/FilterBar.tsx
components/browser/Card.tsx
components/browser/Grid.tsx
components/browser/Skeleton.tsx
app/movies/page.tsx
app/series/page.tsx
```

### Phase 4: Watch Page (2 days)

**Detail View**
- [ ] Backdrop image (blurred background)
- [ ] Poster, title, synopsis, meta (year, runtime, rating)
- [ ] Cast info (from TMDB - optional)

**Torrent Selection**
- [ ] List available qualities (720p, 1080p, 2160p)
- [ ] Show seeders/peers count
- [ ] Click to start streaming

**Video Player**
- [ ] WebTorrent client initialization
- [ ] Select video file from torrent
- [ ] Stream to HTML5 video element
- [ ] Progress: download % + ready to play

**Files**
```
app/watch/[id]/page.tsx
components/player/TorrentList.tsx
components/player/VideoPlayer.tsx
lib/webtorrent/client.ts
```

### Phase 5: Polish (1 day)

**Quality of Life**
- [ ] Search input (debounced)
- [ ] Loading states
- [ ] Error boundaries
- [ ] Empty states
- [ ] Responsive mobile layout

**Theming**
- [ ] CSS variables for easy theme switching
- [ ] Match original dark theme
- [ ] Optional: light theme support

## Technical Notes

### WebTorrent Browser Strategy

```typescript
// lib/webtorrent/client.ts
// Only runs client-side

import WebTorrent from 'webtorrent'

export function createClient() {
  // WebRTC only in browser
  // Falls back to server proxy if needed
  return new WebTorrent({
    tracker: {
      wss: ['wss://tracker.openwebtorrent.com']
    }
  })
}
```

**Streaming Flow:**
1. User clicks quality → magnet URI selected
2. WebTorrent adds magnet
3. Select .mp4/.mkv file from torrent
4. `file.renderTo(videoElement)` or `file.createReadStream()`
5. Show buffer progress

### API Compatibility

Original YTS endpoint format:
```
https://yts.mx/api/v2/list_movies.json?page=1&genre=action&sort_by=rating
```

Our proxy maintains same params:
```
/api/movies?page=1&genre=action&sort=rating
```

### Caching Strategy

- Movie listings: 1 hour (stale-while-revalidate)
- Detail pages: 24 hours
- Images: use next/image optimization

### Data Types (from original)

```typescript
interface Movie {
  imdb_id: string
  title: string
  year: number
  rating: number
  runtime: number
  synopsis: string
  poster: string
  backdrop: string
  genres: string[]
  torrents: {
    [quality: string]: {
      url: string
      magnet: string
      size: string
      seed: number
      peer: number
    }
  }
}

interface Show {
  tvdb_id: string
  title: string
  year: number
  // ... similar structure
}
```

## Key Libraries

```json
{
  "next": "^14.x",
  "react": "^18.x",
  "typescript": "^5.x",
  "tailwindcss": "^3.x",
  "@radix-ui/react-select": "^2.x",
  "webtorrent": "^2.x",
  "lucide-react": "^0.x"
}
```

## Deployment

**Vercel:**
- API routes for proxy/caching
- Edge functions for geolocation if needed
- Image optimization for posters

**Limitations:**
- WebTorrent WebRTC requires browser support
- Large file streaming may need server proxy
- Consider WebSocket server for better torrent performance

## Out of Scope (for MVP)

- Subtitles (OpenSubtitles integration)
- Chromecast/AirPlay
- Trakt.tv sync
- Watchlist/favorites
- Anime tab (can add later, uses same pattern)
- Server-side torrent proxy

## Success Criteria

- [ ] Movies load in < 2 seconds
- [ ] Grid scrolls smoothly (virtualized if needed)
- [ ] Video playback starts in < 10 seconds with good seeds
- [ ] Mobile responsive
- [ ] Dark theme matches original aesthetic
