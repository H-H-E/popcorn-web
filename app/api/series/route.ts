import { NextRequest, NextResponse } from 'next/server'
import { fetchShows, getShowFilters } from '@/lib/providers/tv'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  
  const filters = {
    page: parseInt(searchParams.get('page') || '1'),
    genre: searchParams.get('genre') || undefined,
    sort: searchParams.get('sort') || undefined,
    keywords: searchParams.get('keywords') || undefined,
  }

  try {
    const { shows, hasMore } = await fetchShows(filters)
    
    return NextResponse.json(
      { shows, hasMore, filters: getShowFilters() },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    )
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch shows', shows: [], hasMore: false },
      { status: 500 }
    )
  }
}
