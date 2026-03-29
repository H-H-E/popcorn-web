'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Grid } from '@/components/browser/Grid'
import { FilterBar } from '@/components/browser/FilterBar'
import { Skeleton } from '@/components/browser/Skeleton'
import { Movie } from '@/types'
import { fetchMovies, getMovieFilters } from '@/lib/providers/yts'

function MovieContent() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const searchParams = useSearchParams()
  const filters = getMovieFilters()

  const loadMovies = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { results } = await fetchMovies({
        page: parseInt(searchParams.get('page') || '1'),
        genre: searchParams.get('genre') || undefined,
        type: searchParams.get('quality') || undefined,
        sorter: searchParams.get('sort') || undefined,
        keywords: searchParams.get('keywords') || undefined,
        rating: searchParams.get('rating') || undefined,
      })
      setMovies(results)
    } catch (err) {
      console.error('Failed to load movies:', err)
      const errorMsg = err instanceof Error ? err.message : 'Failed to load movies'
      setError(`${errorMsg} (Check console for details)`)
    } finally {
      setLoading(false)
    }
  }, [searchParams])

  useEffect(() => {
    loadMovies()
  }, [loadMovies])

  return (
    <>
      <FilterBar filters={filters} type="movie" />
      
      {loading ? (
        <Skeleton />
      ) : error ? (
        <div className="flex h-64 flex-col items-center justify-center gap-4 text-[var(--text-muted)]">
          <p className="text-red-400">{error}</p>
          <button 
            onClick={loadMovies}
            className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-medium text-black"
          >
            Retry
          </button>
        </div>
      ) : movies.length > 0 ? (
        <Grid items={movies} type="movie" />
      ) : (
        <div className="flex h-64 items-center justify-center text-[var(--text-muted)]">
          <p>No movies found. Try different filters.</p>
        </div>
      )}
    </>
  )
}

export default function MoviesPage() {
  return (
    <div className="min-h-screen p-4 md:p-6">
      <Suspense fallback={<Skeleton />}>
        <MovieContent />
      </Suspense>
    </div>
  )
}
