# Popcorn Web - Agent Handoff

## Project Status

A modern browser-based Popcorn Time client built with Next.js 14, TypeScript, and Tailwind CSS.

**Location**: `~/codex-mega-git/popcorn-web/`  
**Vercel Project**: `popcorn-web` under `poiesis` team  
**Password**: `6789998212`

## Current State (Last Updated: 2026-03-29)

### Architecture
- **Framework**: Next.js 14 with App Router
- **Deployment**: Vercel (SSR mode with API routes)
- **Data Flow**: Browser → Next.js API Routes → YTS/TV APIs
- **Streaming**: WebTorrent for P2P video streaming (client-side)

### Key Components

1. **API Routes** (server-side proxies):
   - `/api/movies` - Proxies YTS `list_movies.json`
   - `/api/movie` - Proxies YTS `movie_details.json`
   - `/api/shows` - Proxies TV API shows endpoint

2. **Client Providers**:
   - `lib/providers/yts.ts` - Fetches from `/api/movies` (was direct YTS API)
   - `lib/providers/tv.ts` - Fetches from `/api/shows` (was direct TV API)
   - `lib/webtorrent/client.ts` - WebTorrent wrapper for streaming

3. **Pages**:
   - `/movies` - Movie browser with filters
   - `/series` - TV show browser
   - `/watch` - Detail view + WebTorrent player
   - `/password` - Password gate (middleware protected)

### Known Issues

1. **Vercel Authentication Conflict**: 
   - The project has Vercel Deployment Protection enabled
   - This requires SSO authentication before accessing the site
   - The custom password page (`/password`) conflicts with this
   - **Solution**: Disable Vercel Auth in dashboard OR use MCP server to authenticate

2. **Middleware Authentication**:
   - `middleware.ts` guards all routes and redirects to `/password`
   - Password is hardcoded: `6789998212`
   - API routes are exempt from auth check

### YTS API Configuration

Working mirrors (verified 2026-03-29):
- `https://yts.lt` (primary)
- `https://yts.am`
- `https://yts.ag`
- `https://yts.mx` (often blocked by DNS)

All YTS endpoints are proxied through server-side API routes to bypass CORS and DNS blocking.

### Next Steps Needed

1. **Fix Vercel Auth Conflict**:
   - Option A: Disable Vercel Deployment Protection in dashboard (Settings → Deployment Protection)
   - Option B: Use `@vercel/mcp-server` to authenticate and bypass
   - Option C: Remove custom password middleware and rely on Vercel Auth only

2. **Test Movies Loading**:
   - Once auth is fixed, verify `/movies` page loads content
   - Check browser console for API errors
   - Verify server-side API routes are working

3. **Test Streaming**:
   - Click a movie, select quality, test WebTorrent playback
   - May need WebRTC configuration for browser connectivity

4. **TV Shows**:
   - TV API endpoints are configured but may need same mirror fallback logic
   - Currently using: `popcorn-time-api.com`, `tv-v2.api-fetch.website`

### Useful Commands

```bash
# Deploy to production
cd ~/codex-mega-git/popcorn-web && vercel --prod --yes

# View recent deployments
vercel ls popcorn-web

# View logs
vercel logs popcorn-web

# Pull env variables (if needed)
vercel env pull
```

### File Map

```
app/
  api/
    movies/route.ts       # YTS movies proxy
    movie/route.ts        # YTS details proxy
    shows/route.ts        # TV shows proxy
    auth/route.ts         # Password cookie setter
  movies/page.tsx         # Movie grid page
  series/page.tsx         # TV shows grid page
  watch/page.tsx          # Detail/player page
  password/page.tsx       # Password gate
  layout.tsx              # Root layout with theme
  globals.css             # Tailwind + custom theme
components/
  browser/Grid.tsx        # Responsive media grid
  browser/Card.tsx        # Movie/show card
  browser/FilterBar.tsx   # Filter controls
  browser/Skeleton.tsx    # Loading skeleton
  player/VideoPlayer.tsx  # WebTorrent video player
  player/TorrentList.tsx  # Quality selector
lib/
  providers/yts.ts        # YTS API client (uses /api/movies)
  providers/tv.ts         # TV API client (uses /api/shows)
  webtorrent/client.ts   # WebTorrent wrapper
middleware.ts            # Password protection
types/index.ts           # TypeScript types
```

### Original Popcorn Time Reference

The desktop app (at `/Applications/Popcorn-Time.app/`) works because:
- It's NW.js (desktop Chromium) - no CORS restrictions
- Uses `butter-provider` pattern with fallback API URLs
- Same YTS mirrors: `yts.mx`, onion addresses

For browser version, we proxy through Next.js API routes to achieve same result.

## Resources

- YTS API docs: `https://yts.mx/api`
- Popcorn Time API pattern: See `butter-provider/generic.js` in desktop app
- WebTorrent docs: `https://webtorrent.io/docs`

---
**Last Agent**: Claude (Hermes)  
**Task**: Deploy working browser-based Popcorn Time with password protection  
**Status**: Code complete, needs Vercel auth resolution
