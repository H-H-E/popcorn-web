'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Filters } from '@/types'

interface FilterBarProps {
  filters: Filters
  type: 'movie' | 'show'
}

export function FilterBar({ filters, type }: FilterBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams)
    if (value === 'All') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    params.set('page', '1') // Reset to page 1 on filter change
    router.push(`?${params}`)
  }

  return (
    <div className="sticky top-14 z-40 mb-6 flex flex-wrap items-center gap-3 border-b border-[var(--border-color)] bg-[var(--bg-primary)] py-4">
      {/* Genre */}
      <select
        value={searchParams.get('genre') || 'All'}
        onChange={(e) => updateFilter('genre', e.target.value)}
        className="rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
      >
        {filters.genres.map((g) => (
          <option key={g} value={g}>
            {g === 'All' ? 'All Genres' : g}
          </option>
        ))}
      </select>

      {/* Sort */}
      <select
        value={searchParams.get('sort') || 'trending'}
        onChange={(e) => updateFilter('sort', e.target.value)}
        className="rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
      >
        {filters.sorters.map((s) => (
          <option key={s} value={s}>
            Sort by {s}
          </option>
        ))}
      </select>

      {/* Quality - only for movies */}
      {type === 'movie' && filters.types.length > 0 && (
        <select
          value={searchParams.get('quality') || 'All'}
          onChange={(e) => updateFilter('quality', e.target.value)}
          className="rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
        >
          {filters.types.map((q) => (
            <option key={q} value={q}>
              {q === 'All' ? 'All Qualities' : q}
            </option>
          ))}
        </select>
      )}

      {/* Search input */}
      <input
        type="text"
        placeholder="Search..."
        defaultValue={searchParams.get('keywords') || ''}
        onChange={(e) => {
          const value = e.target.value
          if (value.length > 2 || value.length === 0) {
            updateFilter('keywords', value)
          }
        }}
        className="ml-auto rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
      />
    </div>
  )
}
