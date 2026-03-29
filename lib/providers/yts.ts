'use client'

import type { Movie, Filters, FetchResponse, Torrent } from '../../types'

// YTS API mirrors - tried in order until one works
const YTS_APIS = [
  'https://yts.lt',
  'https://yts.am', 
  'https://yts.ag',
  'https://yts.mx',
]

// CORS proxies for when direct access fails
const CORS_PROXIES = [
  'https://api.allorigins.win/raw?url=',
  'https://corsproxy.io/?',
]

interface YTSResponse {
  status: string
  status_message: string
  data: {
    movie_count?: number
    limit?: number
    page_number?: number
    movies?: YTSMovie[]
  }
}

interface YTSMovie {
  id: number
  url: string
  imdb_code: string
  title: string
  title_english: string
  title_long: string
  slug: string
  year: number
  rating: number
  runtime: number
  genres: string[]
  description_full: string
  synopsis: string
  yt_trailer_code: string
  language: string
  mpa_rating: string
  background_image: string
  background_image_original: string
  small_cover_image: string
  medium_cover_image: string
  large_cover_image: string
  torrents: YTSTorrent[]
  date_uploaded: string
  date_uploaded_unix: number
}

interface YTSTorrent {
  url: string
  hash: string
  quality: string
  type: string
  seeds: number
  peers: number
  size: string
  size_bytes: number
  date_uploaded: string
  date_uploaded_unix: number
}

function capitalizeEach(str: string): string {
  return str
    .split(/[-\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

function formatMovie(movie: YTSMovie): Movie {
  const torrents: Record<string, Torrent> = {}

  if (movie.torrents && movie.torrents.length > 0) {
    // Build torrents from right to left (reduceRight behavior from original)
    const torrentArray = [...movie.torrents].reverse()
    for (const t of torrentArray) {
      const dn = `${capitalizeEach(movie.slug).replace(/-+/g, '.')}.${t.quality}.${capitalizeEach(t.type)}-YTS`
      torrents[t.quality] = {
        url: t.url,
        magnet: `magnet:?xt=urn:btih:${t.hash}&dn=${dn}`,
        source: movie.url,
        provider: 'Yts',
        size: t.size_bytes,
        filesize: t.size,
        seed: t.seeds,
        peer: t.peers,
      }
    }
  }

  const curLang = movie.language === 'cn' ? 'zh-cn' : movie.language

  return {
    type: 'movie',
    imdb_id: movie.imdb_code,
    title: movie.title_english,
    year: movie.year,
    genre: movie.genres || [],
    rating: movie.rating,
    runtime: movie.runtime,
    images: '',
    image: movie.large_cover_image,
    cover: movie.large_cover_image,
    backdrop: movie.background_image_original,
    poster: movie.large_cover_image,
    synopsis: movie.description_full || movie.synopsis,
    trailer: movie.yt_trailer_code ? `https://www.youtube.com/watch?v=${movie.yt_trailer_code}` : false,
    certification: movie.mpa_rating,
    torrents: torrents,
    defaultAudio: curLang,
    langs: { [curLang]: torrents },
  }
}

export async function fetchMovies(filters: {
  page?: number
  keywords?: string
  genre?: string
  type?: string
  sorter?: string
  order?: number
  rating?: string
}): Promise<FetchResponse<Movie>> {
  const params: Record<string, string> = {
    sort_by: 'date_added',
    limit: '50',
    with_rt_ratings: 'true',
  }

  if (filters.page) {
    params.page = String(filters.page)
  }
  if (filters.keywords) {
    // Same sanitization as original yts.js
    params.query_term = filters.keywords
      .trim()
      .replace(/\s|-|'|:\./g, 'temp0123')
      .replace(/[^a-zA-Z0-9]/g, '')
      .replace(/temp0123/g, '% ')
  }
  if (filters.type && filters.type !== 'All') {
    params.quality = filters.type
  }
  if (filters.genre && filters.genre !== 'All') {
    params.genre = filters.genre
  }
  if (filters.order === 1) {
    params.order_by = 'asc'
  }
  if (filters.sorter && filters.sorter !== 'last added') {
    switch (filters.sorter) {
      case 'popularity':
      case 'trending':
        params.sort_by = 'download_count'
        break
      default:
        params.sort_by = filters.sorter
    }
  }
  if (filters.rating && filters.rating !== 'All') {
    params.minimum_rating = filters.rating.replace('r', '')
  }

  const queryString = new URLSearchParams(params).toString()
  
  // Try each API mirror until one works
  const errors: string[] = []
  
  for (const baseUrl of YTS_APIS) {
    try {
      const url = `${baseUrl}/api/v2/list_movies.json?${queryString}`
      console.log(`Trying YTS API: ${url}`)
      
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux) AppleWebKit/534.30 (KHTML, like Gecko) PT/4.4.0',
          'Accept': 'application/json',
        },
      })

      if (!res.ok) {
        errors.push(`${baseUrl}: HTTP ${res.status}`)
        continue
      }

      const data: YTSResponse = await res.json()

      if (data.status !== 'ok') {
        errors.push(`${baseUrl}: status ${data.status}`)
        continue
      }

      const movies = (data.data.movies || []).map(formatMovie)
      const hasMore = data.data.movie_count
        ? data.data.movie_count > ((data.data.page_number || 1) * (data.data.limit || 50))
        : false

      return { results: movies, hasMore }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e)
      console.warn(`YTS API failed for ${baseUrl}:`, e)
      errors.push(`${baseUrl}: ${errorMsg}`)
      continue
    }
  }

  // Try CORS proxies as last resort
  for (const proxy of CORS_PROXIES) {
    try {
      const targetUrl = `https://yts.lt/api/v2/list_movies.json?${queryString}`
      const url = `${proxy}${encodeURIComponent(targetUrl)}`
      console.log(`Trying CORS proxy: ${url}`)
      
      const res = await fetch(url)

      if (!res.ok) {
        errors.push(`proxy: HTTP ${res.status}`)
        continue
      }

      const data: YTSResponse = await res.json()

      if (data.status !== 'ok') {
        errors.push(`proxy: status ${data.status}`)
        continue
      }

      const movies = (data.data.movies || []).map(formatMovie)
      const hasMore = data.data.movie_count
        ? data.data.movie_count > ((data.data.page_number || 1) * (data.data.limit || 50))
        : false

      return { results: movies, hasMore }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e)
      console.warn(`CORS proxy failed:`, e)
      errors.push(`proxy: ${errorMsg}`)
      continue
    }
  }

  throw new Error(`All YTS API mirrors failed: ${errors.join('; ')}`)
}

export function getMovieFilters(): Filters {
  return {
    genres: [
      'All', 'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime',
      'Documentary', 'Drama', 'Family', 'Fantasy', 'Film-Noir', 'History',
      'Horror', 'Music', 'Musical', 'Mystery', 'Romance', 'Sci-Fi', 'Short',
      'Sport', 'Thriller', 'War', 'Western'
    ],
    sorters: ['trending', 'popularity', 'last added', 'year', 'title', 'rating'],
    types: ['All', '720p', '1080p', '2160p', '3D'],
    ratings: ['All', 'r9', 'r8', 'r7', 'r6', 'r5', 'r4', 'r3', 'r2', 'r1'],
  }
}

export async function fetchMovieDetails(imdb_id: string): Promise<Movie | null> {
  const params = new URLSearchParams({
    with_images: 'true',
    with_cast: 'true',
  })
  
  for (const baseUrl of YTS_APIS) {
    try {
      const url = `${baseUrl}/api/v2/movie_details.json?movie_id=${imdb_id}&${params}`

      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux) AppleWebKit/534.30 (KHTML, like Gecko) PT/4.4.0',
          'Accept': 'application/json',
        },
      })

      if (!res.ok) continue

      const data: YTSResponse = await res.json()
      
      if (!data.data.movies || data.data.movies.length === 0) {
        return null
      }

      return formatMovie(data.data.movies[0])
    } catch (e) {
      console.warn(`YTS API details failed for ${baseUrl}:`, e)
      continue
    }
  }
  
  return null
}

export async function fetchMovieSuggestions(movie_id: string): Promise<Movie[]> {
  for (const baseUrl of YTS_APIS) {
    try {
      const url = `${baseUrl}/api/v2/movie_suggestions.json?movie_id=${movie_id}`

      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux) AppleWebKit/534.30 (KHTML, like Gecko) PT/4.4.0',
          'Accept': 'application/json',
        },
      })

      if (!res.ok) continue

      const data: YTSResponse = await res.json()
      return (data.data.movies || []).map(formatMovie)
    } catch (e) {
      console.warn(`YTS API suggestions failed for ${baseUrl}:`, e)
      continue
    }
  }
  
  return []
}
