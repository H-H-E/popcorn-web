# Popcorn Web

A modern browser-based streaming interface built with Next.js 14 and React Server Components.

## Architecture

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **APIs**: YTS.mx (movies), PopcornTime TV API (shows)
- **Streaming**: WebTorrent (browser-based BitTorrent)
- **Caching**: Next.js built-in fetch caching

## Project Structure

```
app/
  (tabs)/
    movies/page.tsx      # Movies tab (React Server Component)
    series/page.tsx      # Series tab (React Server Component)
  watch/[id]/
    page.tsx             # Detail view + torrent selection
  api/
    movies/route.ts      # YTS API proxy with caching
    series/route.ts      # TV API proxy with caching
components/
  browser/               # Grid, Cards, FilterBar
  player/                # WebTorrent video player
lib/
  providers/             # YTS, TV API clients
  webtorrent/            # Browser torrent client
```

## Development

```bash
npm install
npm run dev
```

## Features

- ✅ Movies grid with YTS.mx API
- ✅ Series grid with TV API
- ✅ Responsive poster grid
- ✅ Genre/quality/sort filters (URL-based)
- ✅ Detail pages with torrent selection
- ✅ WebTorrent video playback
- ✅ Dark theme matching original Popcorn Time

## TODO

- [ ] Subtitle support (OpenSubtitles)
- [ ] Chromecast/AirPlay
- [ ] Trakt.tv sync
- [ ] Watchlist/favorites
- [ ] Anime tab
- [ ] Episode selection for TV shows
- [ ] Search debouncing
- [ ] Virtual scrolling for large grids

## Legal Notice

This application does not host any content. It provides a user interface for accessing publicly available metadata and torrent magnet links. Users are responsible for complying with local copyright laws.
