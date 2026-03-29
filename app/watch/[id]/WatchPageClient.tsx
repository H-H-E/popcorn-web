'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Movie, Show, Torrent } from '@/types'
import { fetchMovies } from '@/lib/providers/yts'
import { fetchShows } from '@/lib/providers/tv'
import { VideoPlayer } from '@/components/player/VideoPlayer'
import { TorrentList } from '@/components/player/TorrentList'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Clock, Calendar, Star, Tv } from 'lucide-react'

export default function WatchPageClient() {
  const params = useParams()
  const id = params.id as string
  
  const [item, setItem] = useState<Movie | Show | null>(null)
  const [type, setType] = useState<'movie' | 'show'>('movie')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeMagnet, setActiveMagnet] = useState<string | null>(null)
  const [activeQuality, setActiveQuality] = useState<string | null>(null)

  useEffect(() => {
    const loadItem = async () => {
      setLoading(true)
      setError(null)
      
      try {
        const [itemType, itemId] = id.split('-')
        
        if (itemType === 'movie') {
          setType('movie')
          // Search by imdb_id - fetch and find matching movie
          const { movies } = await fetchMovies({ keywords: itemId })
          const movie = movies.find(m => m.imdb_id === itemId)
          
          if (movie) {
            setItem(movie)
            // Auto-select best quality
            const qualities = Object.keys(movie.torrents || {})
            const bestQuality = qualities.includes('1080p') ? '1080p' : 
                               qualities.includes('720p') ? '720p' : 
                               qualities[0]
            if (bestQuality) {
              setActiveQuality(bestQuality)
              setActiveMagnet(movie.torrents[bestQuality].magnet)
            }
          } else {
            setError('Movie not found')
          }
        } else {
          setType('show')
          const { shows } = await fetchShows({ keywords: itemId })
          const show = shows.find(s => s.tvdb_id === itemId)
          
          if (show) {
            setItem(show)
          } else {
            setError('Show not found')
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load')
      } finally {
        setLoading(false)
      }
    }
    
    loadItem()
  }, [id])

  const handleTorrentSelect = (quality: string, magnet: string) => {
    setActiveQuality(quality)
    setActiveMagnet(magnet)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[var(--accent)] border-t-transparent" />
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="mb-2 text-2xl font-bold">Not Found</h1>
          <p className="text-[var(--text-muted)]">{error || 'This item could not be loaded.'}</p>
          <Link href="/movies" className="mt-4 inline-block text-[var(--accent)] hover:underline">
            ← Back to movies
          </Link>
        </div>
      </div>
    )
  }

  const isMovie = type === 'movie'
  const movie = isMovie ? item as Movie : null

  return (
    <div className="min-h-screen">
      {/* Backdrop */}
      {item.backdrop && (
        <div className="absolute inset-0 h-[60vh] overflow-hidden">
          <Image
            src={item.backdrop}
            alt={item.title}
            fill
            className="object-cover opacity-30"
            priority
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/50 to-transparent" />
        </div>
      )}

      <div className="relative z-10 p-4 pt-20 md:p-6 md:pt-32">
        <Link 
          href={isMovie ? '/movies' : '/series'} 
          className="mb-4 inline-flex items-center gap-2 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] md:mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {isMovie ? 'movies' : 'series'}
        </Link>

        <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
          {/* Poster */}
          <div className="flex-shrink-0 mx-auto lg:mx-0">
            <div className="poster-aspect relative w-48 md:w-64 overflow-hidden rounded-lg shadow-2xl">
              {item.poster ? (
                <Image 
                  src={item.poster} 
                  alt={item.title} 
                  fill 
                  className="object-cover" 
                  priority
                  unoptimized
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-[var(--bg-surface)] text-[var(--text-muted)]">
                  No Image
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            <h1 className="mb-2 text-2xl font-bold md:text-4xl">{item.title}</h1>
            
            <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] md:gap-4 md:text-sm">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3 md:h-4 md:w-4" />
                {item.year}
              </span>
              {item.runtime > 0 && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3 md:h-4 md:w-4" />
                  {item.runtime} min
                </span>
              )}
              {item.rating > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="h-3 w-3 text-[var(--accent)] md:h-4 md:w-4" />
                  {item.rating.toFixed(1)}
                </span>
              )}
              {!isMovie && (
                <span className="flex items-center gap-1">
                  <Tv className="h-3 w-3 md:h-4 md:w-4" />
                  TV Series
                </span>
              )}
            </div>

            <div className="mb-4 flex flex-wrap gap-1 md:gap-2">
              {(item.genre || item.genres)?.map((g) => (
                <span key={g} className="rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)] md:px-3 md:py-1 md:text-xs">
                  {g}
                </span>
              ))}
            </div>

            <p className="mb-6 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
              {item.synopsis || 'No synopsis available.'}
            </p>

            {/* Video Player */}
            {activeMagnet && (
              <div className="mb-6">
                <VideoPlayer magnetUri={activeMagnet} />
              </div>
            )}

            {/* Torrent Selection */}
            {isMovie && movie?.torrents && Object.keys(movie.torrents).length > 0 && (
              <div>
                <h2 className="mb-3 text-base font-semibold md:text-lg">Select Quality</h2>
                <TorrentList 
                  torrents={movie.torrents}
                  activeQuality={activeQuality || undefined}
                  onSelect={handleTorrentSelect}
                />
              </div>
            )}

            {!isMovie && (
              <div className="rounded-lg bg-[var(--bg-surface)] p-4 text-center text-sm text-[var(--text-muted)] md:p-6">
                TV episodes browser coming soon. The show metadata is loaded but episode selection requires additional API integration.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
