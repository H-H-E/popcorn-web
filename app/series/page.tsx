import { fetchShows, getShowFilters } from '@/lib/providers/tv'
import { Grid } from '@/components/browser/Grid'
import { FilterBar } from '@/components/browser/FilterBar'
import { Skeleton } from '@/components/browser/Skeleton'
import { Suspense } from 'react'

interface SeriesPageProps {
  searchParams: {
    page?: string
    genre?: string
    sort?: string
    keywords?: string
  }
}

async function ShowGrid({ filters }: { filters: SeriesPageProps['searchParams'] }) {
  const { shows } = await fetchShows({
    page: parseInt(filters.page || '1'),
    genre: filters.genre,
    sort: filters.sort,
    keywords: filters.keywords,
  })

  return <Grid items={shows} type="show" />
}

export default async function SeriesPage({ searchParams }: SeriesPageProps) {
  const filters = getShowFilters()

  return (
    <div className="min-h-screen p-6">
      <FilterBar filters={filters} type="show" />
      
      <Suspense fallback={<Skeleton />}>
        <ShowGrid filters={searchParams} />
      </Suspense>
    </div>
  )
}
