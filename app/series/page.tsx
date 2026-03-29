'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Grid } from '@/components/browser/Grid'
import { FilterBar } from '@/components/browser/FilterBar'
import { Skeleton } from '@/components/browser/Skeleton'
import { Show } from '@/types'
import { fetchShows, getShowFilters } from '@/lib/providers/tv'

function SeriesContent() {
  const [shows, setShows] = useState<Show[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const searchParams = useSearchParams()
  const filters = getShowFilters()

  const loadShows = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { results } = await fetchShows({
        page: parseInt(searchParams.get('page') || '1'),
        genre: searchParams.get('genre') || undefined,
        sorter: searchParams.get('sort') || undefined,
        keywords: searchParams.get('keywords') || undefined,
      })
      setShows(results)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load shows')
    } finally {
      setLoading(false)
    }
  }, [searchParams])

  useEffect(() => {
    loadShows()
  }, [loadShows])

  return (
    <>
      <FilterBar filters={filters} type="show" />
      
      {loading ? (
        <Skeleton />
      ) : error ? (
        <div className="flex h-64 flex-col items-center justify-center gap-4 text-[var(--text-muted)]">
          <p className="text-red-400">{error}</p>
          <button 
            onClick={loadShows}
            className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-medium text-black"
          >
            Retry
          </button>
        </div>
      ) : shows.length > 0 ? (
        <Grid items={shows} type="show" />
      ) : (
        <div className="flex h-64 items-center justify-center text-[var(--text-muted)]">
          <p>No shows found. Try different filters.</p>
        </div>
      )}
    </>
  )
}

export default function SeriesPage() {
  return (
    <div className="min-h-screen p-4 md:p-6">
      <Suspense fallback={<Skeleton />}>
        <SeriesContent />
      </Suspense>
    </div>
  )
}
