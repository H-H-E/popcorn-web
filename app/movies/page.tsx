import { fetchMovies, getMovieFilters } from '@/lib/providers/yts'
import { Grid } from '@/components/browser/Grid'
import { FilterBar } from '@/components/browser/FilterBar'
import { Skeleton } from '@/components/browser/Skeleton'
import { Suspense } from 'react'

interface MoviesPageProps {
  searchParams: {
    page?: string
    genre?: string
    quality?: string
    sort?: string
    keywords?: string
    rating?: string
  }
}

async function MovieGrid({ filters }: { filters: MoviesPageProps['searchParams'] }) {
  const { movies } = await fetchMovies({
    page: parseInt(filters.page || '1'),
    genre: filters.genre,
    quality: filters.quality,
    sort: filters.sort,
    keywords: filters.keywords,
    rating: filters.rating,
  })

  return <Grid items={movies} type="movie" />
}

export default async function MoviesPage({ searchParams }: MoviesPageProps) {
  const filters = getMovieFilters()

  return (
    <div className="min-h-screen p-6">
      <FilterBar filters={filters} type="movie" />
      
      <Suspense fallback={<Skeleton />}>
        <MovieGrid filters={searchParams} />
      </Suspense>
    </div>
  )
}
