import { fetchMovies } from '@/lib/providers/yts'
import { fetchShows } from '@/lib/providers/tv'
import { Movie, Show, Torrent } from '@/types'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Clock, Calendar, Star } from 'lucide-react'

interface WatchPageProps {
  params: {
    id: string
  }
}

async function getItem(id: string): Promise<{ item: Movie | Show; type: 'movie' | 'show' } | null> {
  const [type, actualId] = id.split('-')
  
  if (type === 'movie') {
    // Search by imdb_id - need to fetch and find
    const { movies } = await fetchMovies({ keywords: actualId })
    const movie = movies.find(m => m.imdb_id === actualId)
    if (movie) return { item: movie, type: 'movie' }
  } else {
    const { shows } = await fetchShows({ keywords: actualId })
    const show = shows.find(s => s.tvdb_id === actualId)
    if (show) return { item: show, type: 'show' }
  }
  
  return null
}

export default async function WatchPage({ params }: WatchPageProps) {
  const data = await getItem(params.id)
  
  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="mb-2 text-2xl font-bold">Not Found</h1>
          <p className="text-[var(--text-muted)]">This movie or show could not be found.</p>
          <Link href="/movies" className="mt-4 inline-block text-[var(--accent)] hover:underline">
            ← Back to movies
          </Link>
        </div>
      </div>
    )
  }

  const { item, type } = data
  const isMovie = type === 'movie'
  const torrents = isMovie ? Object.entries((item as Movie).torrents || {}) : []

  return (
    <div className="min-h-screen">
      {/* Backdrop */}
      {item.backdrop && (
        <div className="absolute inset-0 h-[50vh] overflow-hidden">
          <Image
            src={item.backdrop}
            alt={item.title}
            fill
            className="object-cover opacity-30"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/50 to-transparent" />
        </div>
      )}

      <div className="relative z-10 p-6 pt-32">
        <Link href={isMovie ? '/movies' : '/series'} className="mb-6 inline-flex items-center gap-2 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]">
          <ArrowLeft className="h-4 w-4" />
          Back to {isMovie ? 'movies' : 'series'}
        </Link>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Poster */}
          <div className="flex-shrink-0">
            <div className="poster-aspect relative w-64 overflow-hidden rounded-lg shadow-2xl">
              {item.poster ? (
                <Image src={item.poster} alt={item.title} fill className="object-cover" priority />
              ) : (
                <div className="flex h-full items-center justify-center bg-[var(--bg-surface)] text-[var(--text-muted)]">
                  No Image
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            <h1 className="mb-2 text-4xl font-bold">{item.title}</h1>
            
            <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-[var(--text-muted)]">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {item.year}
              </span>
              {item.runtime > 0 && (
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {item.runtime} min
                </span>
              )}
              {item.rating > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-[var(--accent)]" />
                  {item.rating.toFixed(1)}
                </span>
              )}
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              {item.genres?.map((genre) => (
                <span key={genre} className="rounded-full bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--text-secondary)]">
                  {genre}
                </span>
              ))}
            </div>

            <p className="mb-8 max-w-2xl leading-relaxed text-[var(--text-secondary)]">
              {item.synopsis || 'No synopsis available.'}
            </p>

            {/* Torrents - only for movies currently */}
            {isMovie && torrents.length > 0 && (
              <div>
                <h2 className="mb-4 text-lg font-semibold">Available Torrents</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {torrents.map(([quality, torrent]) => (
                    <TorrentCard key={quality} quality={quality} torrent={torrent} />
                  ))}
                </div>
              </div>
            )}

            {!isMovie && (
              <div className="rounded-lg bg-[var(--bg-surface)] p-6 text-center text-[var(--text-muted)]">
                TV show episodes coming soon. For now, use the search to find shows.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function TorrentCard({ quality, torrent }: { quality: string; torrent: Torrent }) {
  return (
    <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent)]/50">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-bold text-[var(--accent)]">{quality}</span>
        <span className="text-xs text-[var(--text-muted)]">{torrent.filesize}</span>
      </div>
      <div className="mb-3 flex items-center gap-4 text-xs text-[var(--text-muted)]">
        <span className="text-green-400">↑ {torrent.seed}</span>
        <span className="text-red-400">↓ {torrent.peer}</span>
      </div>
      <a
        href={torrent.magnet}
        className="block w-full rounded bg-[var(--accent)] py-2 text-center text-sm font-medium text-black transition-colors hover:bg-[var(--accent-hover)]"
      >
        Play
      </a>
    </div>
  )
}
