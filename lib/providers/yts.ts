import { Movie, Filters } from '@/types'

const YTS_API = 'https://yts.mx/'

interface YTSResponse {
  data: {
    movies?: YTSMovie[]
    movie_count?: number
    page_number?: number
  }
}

interface YTSMovie {
  id: number
  imdb_code: string
  title_english: string
  year: number
  rating: number
  runtime: number
  genres: string[]
  description_full: string
  large_cover_image: string
  background_image_original: string
  yt_trailer_code: string
  mpa_rating: string
  language: string
  slug: string
  torrents: YTSTorrent[]
}

interface YTSTorrent {
  url: string
  hash: string
  quality: string
  type: string
  size: string
  size_bytes: number
  seeds: number
  peers: number
}

export async function fetchMovies(filters: {
  page?: number
  genre?: string
  quality?: string
  sort?: string
  keywords?: string
  rating?: string
}): Promise<{ movies: Movie[]; hasMore: boolean }> {
  const params = new URLSearchParams({
    sort_by: getSortBy(filters.sort),
    limit: '50',
    with_rt_ratings: 'true',
  })

  if (filters.page) params.set('page', String(filters.page))
  if (filters.genre && filters.genre !== 'All') params.set('genre', filters.genre)
  if (filters.quality && filters.quality !== 'All') params.set('quality', filters.quality)
  if (filters.keywords) {
    const sanitized = filters.keywords
      .trim()
      .replace(/\s|-|'|:\./g, 'temp0123')
      .replace(/[^a-zA-Z0-9]/g, '')
      .replace(/temp0123/g, '% ')
    params.set('query_term', sanitized)
  }
  if (filters.rating && filters.rating !== 'All') {
    params.set('minimum_rating', filters.rating.replace('r', ''))
  }

  const url = `${YTS_API}api/v2/list_movies.json?${params}`
  
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Linux) AppleWebkit/534.30 (KHTML, like Gecko) PT/4.4.0',
    },
    next: { revalidate: 3600 }, // 1 hour cache
  })

  if (!res.ok) {
    throw new Error(`YTS API failed: ${res.status}`)
  }

  const data: YTSResponse = await res.json()
  
  const movies = (data.data.movies || []).map(formatMovie)
  const hasMore = data.data.movie_count 
    ? data.data.movie_count > (data.data.page_number || 1) * 50 
    : false

  return { movies, hasMore }
}

function formatMovie(movie: YTSMovie): Movie {
  const torrents: Record<string, any> = {}
  
  if (movie.torrents) {
    for (const t of movie.torrents) {
      torrents[t.quality] = {
        url: t.url,
        magnet: `magnet:?xt=urn:btih:${t.hash}&dn=${movie.slug}. ${t.quality}.${t.type}-YTS`,
        source: movie.url || '',
        provider: 'YTS',
        size: t.size_bytes,
        filesize: t.size,
        seed: t.seeds,
        peer: t.peers,
      }
    }
  }

  return {
    imdb_id: movie.imdb_code,
    title: movie.title_english,
    year: movie.year,
    rating: movie.rating,
    runtime: movie.runtime,
    synopsis: movie.description_full,
    poster: movie.large_cover_image,
    backdrop: movie.background_image_original,
    genres: movie.genres || [],
    torrents,
  }
}

function getSortBy(sort?: string): string {
  switch (sort) {
    case 'popularity':
    case 'trending':
      return 'download_count'
    case 'rating':
      return 'rating'
    case 'year':
      return 'year'
    case 'title':
      return 'title'
    default:
      return 'date_added'
  }
}

export function getMovieFilters(): Filters {
  return {
    genres: [
      'All', 'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime',
      'Documentary', 'Drama', 'Family', 'Fantasy', 'Film-Noir', 'History',
      'Horror', 'Music', 'Musical', 'Mystery', 'Romance', 'Sci-Fi', 'Short',
      'Sport', 'Thriller', 'War', 'Western'
    ],
    sorters: ['trending', 'popularity', 'rating', 'year', 'title'],
    types: ['All', '720p', '1080p', '2160p', '3D'],
    ratings: ['All', '9', '8', '7', '6', '5', '4', '3', '2', '1'],
  }
}
