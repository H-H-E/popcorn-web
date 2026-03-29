'use client'

import { Card } from './Card'
import { Movie, Show } from '@/types'
import { Film, Tv } from 'lucide-react'

interface GridProps {
  items: (Movie | Show)[]
  type: 'movie' | 'show'
}

export function Grid({ items, type }: GridProps) {
  if (items.length === 0) {
    const Icon = type === 'movie' ? Film : Tv
    
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3 text-[var(--text-muted)]">
        <Icon className="h-12 w-12 opacity-30" />
        <p>No {type === 'movie' ? 'movies' : 'series'} found</p>
        <p className="text-sm opacity-60">Try adjusting your filters</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
      {items.map((item) => (
        <Card 
          key={type === 'movie' ? (item as Movie).imdb_id : (item as Show).tvdb_id} 
          item={item} 
          type={type} 
        />
      ))}
    </div>
  )
}
