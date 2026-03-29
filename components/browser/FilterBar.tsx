'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Filters } from '@/types'
import { Filter, Search, X } from 'lucide-react'

interface FilterBarProps {
  filters: Filters
  type: 'movie' | 'show'
}

export function FilterBar({ filters, type }: FilterBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [searchValue, setSearchValue] = useState(searchParams.get('keywords') || '')

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams)
    if (value === 'All' || value === '') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    params.set('page', '1')
    router.push(`?${params.toString()}`)
  }

  const clearFilters = () => {
    router.push('?')
    setSearchValue('')
  }

  const hasFilters = searchParams.toString().length > 0

  return (
    <div className="sticky top-14 z-40 mb-6 space-y-3 border-b border-[var(--border-color)] bg-[var(--bg-primary)] pb-4 pt-2">
      <div className="flex flex-wrap items-center gap-2">
        {/* Genre */}
        <div className="relative">
          <select
            value={searchParams.get('genre') || 'All'}
            onChange={(e) => updateFilter('genre', e.target.value)}
            className="appearance-none rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] py-2 pl-3 pr-8 text-sm text-[var(--text-primary)] outline-none transition-colors hover:border-[var(--accent)]/50 focus:border-[var(--accent)]"
          >
            {filters.genres.map((g) => (
              <option key={g} value={g}>
                {g === 'All' ? 'All Genres' : g}
              </option>
            ))}
          </select>
          <Filter className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--text-muted)]" />
        </div>

        {/* Sort */}
        <div className="relative">
          <select
            value={searchParams.get('sort') || 'trending'}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="appearance-none rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] py-2 pl-3 pr-8 text-sm text-[var(--text-primary)] outline-none transition-colors hover:border-[var(--accent)]/50 focus:border-[var(--accent)]"
          >
            {filters.sorters.map((s) => (
              <option key={s} value={s}>
                Sort: {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          <Filter className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--text-muted)]" />
        </div>

        {/* Quality - only for movies */}
        {type === 'movie' && filters.types.length > 0 && (
          <div className="relative">
            <select
              value={searchParams.get('quality') || 'All'}
              onChange={(e) => updateFilter('quality', e.target.value)}
              className="appearance-none rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] py-2 pl-3 pr-8 text-sm text-[var(--text-primary)] outline-none transition-colors hover:border-[var(--accent)]/50 focus:border-[var(--accent)]"
            >
              {filters.types.map((q) => (
                <option key={q} value={q}>
                  {q === 'All' ? 'All Qualities' : q}
                </option>
              ))}
            </select>
            <Filter className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--text-muted)]" />
          </div>
        )}

        {/* Rating */}
        {filters.ratings.length > 0 && (
          <div className="relative">
            <select
              value={searchParams.get('rating') || 'All'}
              onChange={(e) => updateFilter('rating', e.target.value)}
              className="appearance-none rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] py-2 pl-3 pr-8 text-sm text-[var(--text-primary)] outline-none transition-colors hover:border-[var(--accent)]/50 focus:border-[var(--accent)]"
            >
              {filters.ratings.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Ratings' : `${r} Rating`}
                </option>
              ))}
            </select>
            <Filter className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--text-muted)]" />
          </div>
        )}

        {/* Search input */}
        <div className="relative ml-auto">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder={`Search ${type === 'movie' ? 'movies' : 'series'}...`}
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value)
              if (e.target.value.length > 2 || e.target.value.length === 0) {
                updateFilter('keywords', e.target.value)
              }
            }}
            className="w-40 rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-all focus:w-56 focus:border-[var(--accent)] md:w-48"
          />
          {searchValue && (
            <button
              onClick={() => {
                setSearchValue('')
                updateFilter('keywords', '')
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Clear filters */}
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-muted)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--text-primary)]"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>
    </div>
  )
}
