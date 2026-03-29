'use client'

import { Movie, Show } from '@/types'
import Image from 'next/image'
import Link from 'next/link'
import { Play } from 'lucide-react'

interface CardProps {
  item: Movie | Show
  type: 'movie' | 'show'
}

export function Card({ item, type }: CardProps) {
  const id = type === 'movie' ? (item as Movie).imdb_id : (item as Show).tvdb_id
  const href = `/watch/${type === 'movie' ? 'movie' : 'show'}-${id}`

  return (
    <Link href={href} className="group relative block overflow-hidden rounded-md">
      <div className="poster-aspect relative bg-[var(--bg-surface)]">
        {item.poster ? (
          <Image
            src={item.poster}
            alt={item.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--text-muted)]">
            No Image
          </div>
        )}
        
        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/40">
          <Play className="h-12 w-12 text-white opacity-0 transition-all duration-300 group-hover:opacity-100" />
        </div>
        
        {/* Rating badge */}
        {item.rating > 0 && (
          <div className="absolute left-2 top-2 rounded bg-black/70 px-2 py-1 text-xs font-bold text-[var(--accent)]">
            ★ {item.rating.toFixed(1)}
          </div>
        )}
      </div>
      
      <div className="mt-2">
        <h3 className="truncate text-sm font-medium text-[var(--text-primary)]">
          {item.title}
        </h3>
        <p className="text-xs text-[var(--text-muted)]">{item.year}</p>
      </div>
    </Link>
  )
}
