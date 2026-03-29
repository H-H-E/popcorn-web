# Popcorn Web

A **100% client-side** browser-based streaming interface. No server required - can be hosted on GitHub Pages, Netlify, Vercel static, or IPFS.

## Architecture

- **Framework**: Next.js 14 (static export)
- **Styling**: Tailwind CSS
- **APIs**: Direct browser fetch to YTS.mx (movies) and TV APIs (shows)
- **Streaming**: WebTorrent (WebRTC-based BitTorrent in browser)
- **Deployment**: Static HTML/JS - no server needed

## Why Client-Side?

- **No server to take down** - Just static files
- **Direct API calls** - Browser talks directly to YTS/TV APIs
- **P2P streaming** - WebTorrent connects peer-to-peer via WebRTC
- **Host anywhere** - GitHub Pages, Netlify, IPFS, etc.

## Project Structure

```
app/
  movies/page.tsx          # Movies tab (client-side data fetching)
  series/page.tsx          # Series tab (client-side data fetching)
  watch/[id]/              # Detail view with WebTorrent player
components/
  browser/                 # Grid, Cards, FilterBar
  player/                  # VideoPlayer, TorrentList
lib/
  providers/               # YTS, TV API clients (browser fetch)
  webtorrent/              # WebTorrent client helpers
```

## Development

```bash
npm install
npm run dev
```

## Build (Static Export)

```bash
npm run build
# Output in dist/ - ready to deploy anywhere
```

## Features

- ✅ Movies from YTS.mx API
- ✅ Series from TV APIs
- ✅ Responsive poster grid with dark theme
- ✅ Genre/quality/sort filters (URL-based)
- ✅ Detail pages with torrent selection
- ✅ **WebTorrent video streaming** - no server needed
- ✅ Auto-select best quality
- ✅ Dark theme matching original Popcorn Time

## WebTorrent Streaming

The video player uses WebTorrent to stream directly in the browser:

1. Click a quality → magnet link selected
2. WebTorrent client connects via WebRTC
3. Finds peers in the torrent swarm
4. Starts downloading and streaming to HTML5 video
5. Progressive download + playback

**Trackers used:**
- `wss://tracker.openwebtorrent.com`
- `wss://tracker.webtorrent.dev`
- `wss://tracker.btorrent.xyz`

## API Endpoints (Hardcoded)

- **YTS (Movies)**: `https://yts.mx/api/v2/list_movies.json`
- **TV**: `['https://tv-v2.api-fetch.website/', 'https://popcorn-time-api.com/']`

All requests are made directly from the browser - no proxy server.

## Deployment Options

1. **GitHub Pages**: Push `dist/` to `gh-pages` branch
2. **Netlify**: Drag & drop `dist/` folder
3. **Vercel**: `vercel --prod` (static mode)
4. **IPFS**: `ipfs add -r dist/`
5. **Any static host**: Just upload `dist/` contents

## Legal Notice

This application does not host any content. It provides a user interface for accessing publicly available metadata and torrent magnet links. All streaming happens peer-to-peer via WebTorrent. Users are responsible for complying with local copyright laws.
