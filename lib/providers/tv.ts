import { Show, Filters } from '@/types'

// TV API endpoint - using same onion address from original
const TV_API = 'http://popcornsayzvav2ouwl2iussmgcmfw6wuat7gnoldwfjupfcea5tnyad.onion/'

// Fallback: use a CORS proxy or mirror if needed
const TV_API_PROXY = 'https://tv-v2.api-fetch.website/'

export async function fetchShows(filters: {
  page?: number
  genre?: string
  sort?: string
  keywords?: string
}): Promise<{ shows: Show[]; hasMore: boolean }> {
  const params = new URLSearchParams({
    sort: filters.sort === 'popularity' ? 'seeds' : filters.sort || 'seeds',
    limit: '50',
  })

  if (filters.page) params.set('page', String(filters.page))
  if (filters.genre && filters.genre !== 'All') params.set('genre', filters.genre)
  if (filters.keywords) params.set('keywords', filters.keywords.trim())

  // Try primary then fallback
  const urls = [
    `${TV_API}shows/${filters.page || 1}?${params}`,
    `${TV_API_PROXY}shows/${filters.page || 1}?${params}`,
  ]

  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux) AppleWebkit/534.30 (KHTML, like Gecko) PT/4.4.0',
        },
        next: { revalidate: 3600 },
      })

      if (res.ok) {
        const data = await res.json()
        const shows = (Array.isArray(data) ? data : []).map(formatShow)
        return { shows, hasMore: shows.length === 50 }
      }
    } catch (e) {
      console.warn(`TV API failed for ${url}:`, e)
    }
  }

  return { shows: [], hasMore: false }
}

function formatShow(show: any): Show {
  return {
    tvdb_id: show.tvdb_id || show._id,
    imdb_id: show.imdb_id,
    title: show.title,
    year: show.year,
    rating: show.rating?.percentage ? show.rating.percentage / 10 : 0,
    synopsis: show.synopsis || show.overview,
    poster: show.images?.poster || show.poster,
    backdrop: show.images?.fanart || show.images?.banner,
    genres: show.genres || [],
    status: show.status,
    runtime: show.runtime,
  }
}

export function getShowFilters(): Filters {
  return {
    genres: [
      'All', 'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary',
      'Drama', 'Family', 'Fantasy', 'Horror', 'Mini Series', 'Mystery', 'News',
      'Reality', 'Romance', 'Science Fiction', 'Sport', 'Thriller', 'Western'
    ],
    sorters: ['trending', 'popularity', 'updated', 'year', 'name', 'rating'],
    types: [],
    ratings: ['All'],
  }
}
