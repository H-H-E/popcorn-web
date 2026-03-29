'use client'

import { formatFileSize } from '@/lib/webtorrent/client'
import { Torrent } from '@/types'
import { Play, Users, HardDrive, CheckCircle2 } from 'lucide-react'

interface TorrentListProps {
  torrents: Record<string, Torrent>
  activeQuality?: string
  onSelect: (quality: string, magnet: string) => void
  loading?: boolean
}

const QUALITY_ORDER = ['2160p', '1080p', '720p', '480p', '360p']

export function TorrentList({ torrents, activeQuality, onSelect, loading }: TorrentListProps) {
  // Sort qualities by preference (highest first)
  const sortedQualities = Object.keys(torrents).sort((a, b) => {
    const aIndex = QUALITY_ORDER.indexOf(a)
    const bIndex = QUALITY_ORDER.indexOf(b)
    if (aIndex === -1 && bIndex === -1) return a.localeCompare(b)
    if (aIndex === -1) return 1
    if (bIndex === -1) return -1
    return aIndex - bIndex
  })

  if (sortedQualities.length === 0) {
    return (
      <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 text-center">
        <p className="text-[var(--text-muted)]">No torrents available</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-[var(--text-secondary)]">Available Qualities</h3>

      <div className="space-y-2">
        {sortedQualities.map((quality) => {
          const torrent = torrents[quality]
          const isActive = quality === activeQuality
          const isLoading = loading && isActive

          return (
            <button
              key={quality}
              onClick={() => onSelect(quality, torrent.magnet)}
              disabled={loading}
              className={`
                group flex w-full items-center justify-between rounded-lg border p-4
                transition-all duration-200
                ${isActive
                  ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/50 hover:bg-[var(--bg-hover)]'
                }
                ${loading && !isActive ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
              `}
            >
              <div className="flex items-center gap-4">
                {/* Quality Badge */}
                <div
                  className={`
                    flex h-10 w-16 items-center justify-center rounded font-bold text-sm
                    ${isActive
                      ? 'bg-[var(--accent)] text-black'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    }
                  `}
                >
                  {quality}
                </div>

                {/* Torrent Info */}
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-[var(--text-primary)]">
                      {torrent.provider || torrent.source || 'WebTorrent'}
                    </span>
                    {isActive && (
                      <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" />
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-[var(--text-muted)]">
                    <span className="flex items-center gap-1">
                      <HardDrive className="h-3 w-3" />
                      {formatFileSize(torrent.size || 0)}
                    </span>
                    {torrent.filesize && (
                      <span className="flex items-center gap-1">
                        {torrent.filesize}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Peers Count & Play Button */}
              <div className="flex items-center gap-4">
                {/* Seeders/Peers */}
                <div className="text-right">
                  <div className="flex items-center gap-1 text-sm font-medium text-green-500">
                    <Users className="h-3 w-3" />
                    <span>{torrent.seed?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {torrent.peer?.toLocaleString() || '0'} peers
                  </div>
                </div>

                {/* Play Button */}
                <div
                  className={`
                    flex h-10 w-10 items-center justify-center rounded-full
                    transition-all duration-200
                    ${isActive
                      ? 'bg-[var(--accent)] text-black'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] group-hover:bg-[var(--accent)] group-hover:text-black'
                    }
                    ${isLoading ? 'animate-pulse' : ''}
                  `}
                >
                  {isLoading ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
                  ) : (
                    <Play className="h-4 w-4 ml-0.5" fill="currentColor" />
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Help Text */}
      <p className="text-xs text-[var(--text-muted)]">
        Select a quality to start streaming. Higher qualities require faster internet.
      </p>
    </div>
  )
}
