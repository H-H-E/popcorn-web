'use client'

import { Movie, Show } from '@/types'
import Image from 'next/image'
import Link from 'next/link'
import { Play, Star } from 'lucide-react'

interface CardProps {
  item: Movie | Show
  type: 'movie' | 'show'
}

function getItemId(item: Movie | Show, type: 'movie' | 'show'): string {
  return type === 'movie' ? (item as Movie).imdb_id : (item as Show).tvdb_id
}

export function Card({ item, type }: CardProps) {
  const id = getItemId(item, type)
  const href = `/watch?id=${type === 'movie' ? 'movie' : 'show'}-${id}`

  return (
    <Link 
      href={href} 
      className="group relative block overflow-hidden rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-black/30"
    >
      <div className="poster-aspect relative bg-[var(--bg-surface)]">
        {item.poster ? (
          <Image
            src={item.poster}
            alt={item.title}
            fill
            className="object-cover transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-[var(--text-muted)]">
            <Play className="h-10 w-10 opacity-30" />
            <span className="text-xs">No Image</span>
          </div>
        )}
        
        {/* Hover overlay with play icon */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all duration-300 group-hover:bg-black/50">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] opacity-0 shadow-lg transition-all duration-300 group-hover:opacity-100 group-hover:scale-100 scale-75">
            <Play className="h-6 w-6 text-black fill-current" />
          </div>
        </div>
        
        {/* Rating badge */}
        {item.rating > 0 && (
          <div className="absolute left-2 top-2 flex items-center gap-1 rounded bg-black/70 px-2 py-1 text-xs font-bold text-[var(--accent)]">
            <Star className="h-3 w-3 fill-current" />
            {item.rating.toFixed(1)}
          </div>
        )}
        
        {/* Quality badge - for movies */}
        {type === 'movie' && (item as Movie).torrents && Object.keys((item as Movie).torrents).length > 0 && (
          <div className="absolute right-2 top-2 rounded bg-[var(--accent)] px-1.5 py-0.5 text-xs font-bold text-black">
            {Object.keys((item as Movie).torrents).pop()}
          </div>
        )}
      </div>
      
      <div className="mt-2 space-y-0.5">
        <h3 className="truncate text-sm font-medium text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
          {item.title}
        </h3>
        <p className="text-xs text-[var(--text-muted)]">{item.year}</p>
      </div>
    </Link>
  )
}
