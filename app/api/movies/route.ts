import { NextRequest, NextResponse } from 'next/server'
import { fetchMovies, getMovieFilters } from '@/lib/providers/yts'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  
  const filters = {
    page: parseInt(searchParams.get('page') || '1'),
    genre: searchParams.get('genre') || undefined,
    quality: searchParams.get('quality') || undefined,
    sort: searchParams.get('sort') || undefined,
    keywords: searchParams.get('keywords') || undefined,
    rating: searchParams.get('rating') || undefined,
  }

  try {
    const { movies, hasMore } = await fetchMovies(filters)
    
    return NextResponse.json(
      { movies, hasMore, filters: getMovieFilters() },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    )
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch movies', movies: [], hasMore: false },
      { status: 500 }
    )
  }
}
