'use client'

import type { Show, Filters, FetchResponse } from '../../types'

// TV API endpoints - try each until one works
const TV_API_ENDPOINTS = [
  'https://tv-v2.api-fetch.website',
  'https://popcorn-time-api.com',
]

// CORS proxies for when direct access fails
const CORS_PROXIES = [
  'https://api.allorigins.win/raw?url=',
  'https://corsproxy.io/?',
]

interface TVShowResponse {
  _id: string
  imdb_id: string
  tvdb_id: string
  title: string
  year: number
  slug: string
  synopsis: string
  runtime: number
  status: string
  type: string
  genres: string[]
  images?: {
    poster?: string
    fanart?: string
    banner?: string
  }
  rating?: {
    percentage?: number
    votes?: number
    loved?: number
    hated?: number
  }
  locale?: string
  contentLocale?: string
  num_seasons?: number
  episodes?: any[]
}

function formatShow(show: TVShowResponse): Show {
  const rating = show.rating?.percentage ? show.rating.percentage / 10 : 0
  
  return {
    type: 'show',
    tvdb_id: show.tvdb_id || show._id,
    imdb_id: show.imdb_id,
    title: show.title,
    year: show.year,
    rating: rating,
    synopsis: show.synopsis,
    poster: show.images?.poster || '',
    backdrop: show.images?.fanart || show.images?.banner || '',
    genres: show.genres || [],
    status: show.status || '',
    runtime: show.runtime || 0,
    images: show.images,
  }
}

async function tryEndpoints<T>(
  path: string,
  params: URLSearchParams,
  formatter: (data: any) => T
): Promise<T | null> {
  const errors: string[] = []
  
  for (const endpoint of TV_API_ENDPOINTS) {
    try {
      const url = `${endpoint}${path}?${params.toString()}`
      console.log(`Trying TV API: ${url}`)
      
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux) AppleWebKit/534.30 (KHTML, like Gecko) PT/4.4.0',
          'Accept': 'application/json',
        },
      })

      if (res.ok) {
        const data = await res.json()
        return formatter(data)
      } else {
        errors.push(`${endpoint}: HTTP ${res.status}`)
      }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e)
      console.warn(`TV API endpoint failed: ${endpoint}`, e)
      errors.push(`${endpoint}: ${errorMsg}`)
    }
  }
  
  // Try CORS proxies as last resort
  for (const proxy of CORS_PROXIES) {
    try {
      const targetUrl = `https://popcorn-time-api.com/${path}?${params.toString()}`
      const url = `${proxy}${encodeURIComponent(targetUrl)}`
      console.log(`Trying TV CORS proxy: ${url}`)
      
      const res = await fetch(url)

      if (res.ok) {
        const data = await res.json()
        return formatter(data)
      } else {
        errors.push(`proxy: HTTP ${res.status}`)
      }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e)
      console.warn(`TV CORS proxy failed:`, e)
      errors.push(`proxy: ${errorMsg}`)
    }
  }
  
  console.error(`All TV API mirrors failed: ${errors.join('; ')}`)
  return null
}

export async function fetchShows(filters: {
  page?: number
  keywords?: string
  genre?: string
  sorter?: string
  order?: number
}): Promise<FetchResponse<Show>> {
  const page = filters.page || 1
  const params = new URLSearchParams({
    sort: 'seeds',
    limit: '50',
  })

  if (filters.keywords) {
    params.set('keywords', filters.keywords.trim())
  }
  if (filters.genre && filters.genre !== 'All') {
    params.set('genre', filters.genre)
  }
  if (filters.order) {
    params.set('order', String(filters.order))
  }
  if (filters.sorter && filters.sorter !== 'popularity') {
    params.set('sort', filters.sorter)
  }

  const result = await tryEndpoints(
    `shows/${page}`,
    params,
    (data: TVShowResponse[]) => {
      const shows = (Array.isArray(data) ? data : []).map(show => {
        const formatted = formatShow(show)
        formatted.type = 'show'
        return formatted
      })
      return {
        results: shows,
        hasMore: shows.length === 50,
      }
    }
  )

  return result || { results: [], hasMore: false }
}

export function getShowFilters(): Filters {
  return {
    genres: [
      'All', 'Action', 'Adventure', 'Animation', 'Children', 'Comedy', 'Crime',
      'Documentary', 'Drama', 'Family', 'Fantasy', 'Game Show', 'Home and Garden',
      'Horror', 'Mini Series', 'Mystery', 'News', 'Reality', 'Romance',
      'Science Fiction', 'Soap', 'Special Interest', 'Sport', 'Suspense',
      'Talk Show', 'Thriller', 'Western'
    ],
    sorters: ['trending', 'popularity', 'updated', 'year', 'name', 'rating'],
    types: [],
    ratings: ['All'],
  }
}

export async function fetchShowDetails(imdb_id: string): Promise<Show | null> {
  const params = new URLSearchParams()
  
  const result = await tryEndpoints(
    `show/${imdb_id}`,
    params,
    (data: TVShowResponse) => formatShow(data)
  )

  return result
}

export async function fetchShowTorrents(imdb_id: string): Promise<any> {
  const params = new URLSearchParams()
  
  const result = await tryEndpoints(
    `show/${imdb_id}/torrents`,
    params,
    (data: any) => data
  )

  return result || {}
}

export async function fetchEpisodeTorrents(
  imdb_id: string,
  season: number,
  episode: number
): Promise<any> {
  const params = new URLSearchParams()
  
  const result = await tryEndpoints(
    `show/${imdb_id}/${season}/${episode}/torrents`,
    params,
    (data: any) => data
  )

  return result || {}
}
