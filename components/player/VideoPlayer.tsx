'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import {
  createClient,
  findVideoFile,
  getTorrentProgress,
  getBufferStatus,
  formatFileSize,
  formatSpeed,
  formatTimeRemaining,
  isVideoFile,
  type TorrentInstance,
  type WebTorrentClient,
  type VideoFile,
} from '@/lib/webtorrent/client'

interface VideoPlayerProps {
  magnetUri: string
}

type PlayerStatus = 'initializing' | 'finding-peers' | 'downloading' | 'buffering' | 'ready' | 'error'

interface PlayerStats {
  progress: number
  downloaded: number
  total: number
  downloadSpeed: number
  uploadSpeed: number
  peers: number
  timeRemaining: number
  bufferPercent: number
}

export function VideoPlayer({ magnetUri }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const clientRef = useRef<WebTorrentClient | null>(null)
  const torrentRef = useRef<TorrentInstance | null>(null)
  const fileRef = useRef<VideoFile | null>(null)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const [status, setStatus] = useState<PlayerStatus>('initializing')
  const [error, setError] = useState<string>('')
  const [stats, setStats] = useState<PlayerStats>({
    progress: 0,
    downloaded: 0,
    total: 0,
    downloadSpeed: 0,
    uploadSpeed: 0,
    peers: 0,
    timeRemaining: 0,
    bufferPercent: 0,
  })

  // Update stats from torrent and video element
  const updateStats = useCallback(() => {
    const torrent = torrentRef.current
    const video = videoRef.current

    let newStats = { ...stats }

    if (torrent) {
      const progress = getTorrentProgress(torrent)
      newStats = {
        ...newStats,
        progress: progress.progress,
        downloaded: progress.downloaded,
        total: progress.total,
        downloadSpeed: progress.downloadSpeed,
        uploadSpeed: progress.uploadSpeed,
        peers: progress.peers,
        timeRemaining: torrent.timeRemaining ? Math.floor(torrent.timeRemaining / 1000) : 0,
      }
    }

    if (video) {
      const buffer = getBufferStatus(video)
      newStats.bufferPercent = buffer.buffered

      // Auto-transition from buffering to ready when we have enough buffer
      if (status === 'buffering' && buffer.buffered > 5) {
        setStatus('ready')
      }
    }

    setStats(newStats)
  }, [stats, status])

  // Cleanup function
  const cleanup = useCallback(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current)
      progressIntervalRef.current = null
    }

    // Remove torrent from client
    if (clientRef.current && torrentRef.current) {
      try {
        const magnetURI = torrentRef.current.magnetURI
        clientRef.current.remove(magnetURI)
      } catch {
        // Ignore errors during cleanup
      }
    }

    // Destroy client
    if (clientRef.current) {
      try {
        clientRef.current.destroy()
      } catch {
        // Ignore errors during cleanup
      }
      clientRef.current = null
    }

    torrentRef.current = null
    fileRef.current = null
  }, [])

  useEffect(() => {
    let isMounted = true
    let retryCount = 0
    const MAX_RETRIES = 3

    const loadTorrent = async () => {
      if (!isMounted) return

      try {
        setStatus('initializing')
        setError('')

        // Create WebTorrent client
        const client = await createClient()
        clientRef.current = client

        // Handle client-level errors
        client.on('error', (err: Error) => {
          console.error('WebTorrent client error:', err)
          if (isMounted) {
            setError(`Client error: ${err.message}`)
            setStatus('error')
          }
        })

        // Add torrent
        setStatus('finding-peers')

        const torrent = client.add(magnetUri, {
          announce: [
            'wss://tracker.openwebtorrent.com',
            'wss://tracker.webtorrent.dev',
            'wss://tracker.btorrent.xyz',
          ],
        })

        torrentRef.current = torrent as unknown as TorrentInstance

        // Wait for metadata
        torrent.on('metadata', () => {
          if (!isMounted) return

          // Find video file
          const files = (torrent.files || []) as VideoFile[]
          const videoFile = findVideoFile(files)

          if (!videoFile) {
            // Check if there are any files at all
            if (files.length === 0) {
              setError('No files found in torrent')
            } else {
              // List available files for debugging
              const availableFiles = files.map((f) => f.name).join(', ')
              setError(`No video file found. Available: ${availableFiles}`)
            }
            setStatus('error')
            return
          }

          fileRef.current = videoFile

          // Start downloading
          setStatus('downloading')

          // Render to video element when enough data is available
          const videoElement = videoRef.current
          if (videoElement) {
            // Use a timeout to ensure the DOM is ready
            setTimeout(() => {
              if (!isMounted || !fileRef.current) return

              try {
                fileRef.current.renderTo(videoElement, {
                  autoplay: false,
                  controls: true,
                })

                // Transition to buffering/ready based on download progress
                setStatus('buffering')
              } catch (err) {
                console.error('Failed to render video:', err)
                setError('Failed to render video to player')
                setStatus('error')
              }
            }, 100)
          }
        })

        // Track download progress
        torrent.on('download', () => {
          if (!isMounted) return
          updateStats()

          // Auto-ready when we have enough pieces downloaded
          if (torrent.progress > 0.05 && status === 'downloading') {
            setStatus('buffering')
          }
        })

        // Wire/peer events
        torrent.on('wire', () => {
          if (isMounted) {
            updateStats()
          }
        })

        // Error handling
        torrent.on('error', (err: Error) => {
          console.error('Torrent error:', err)
          if (isMounted) {
            setError(`Torrent error: ${err.message}`)
            setStatus('error')
          }
        })

        // No peers timeout
        setTimeout(() => {
          if (isMounted && status === 'finding-peers' && torrent.numPeers === 0) {
            if (retryCount < MAX_RETRIES) {
              retryCount++
              console.log(`Retrying... attempt ${retryCount}/${MAX_RETRIES}`)
              // Remove and re-add the torrent to try different trackers
              try {
                client.remove(magnetUri)
                setTimeout(() => loadTorrent(), 1000)
              } catch {
                // If remove fails, just try to continue
              }
            }
          }
        }, 15000)

      } catch (err) {
        console.error('Failed to load WebTorrent:', err)
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to initialize torrent client')
          setStatus('error')
        }
      }
    }

    loadTorrent()

    // Start progress update interval
    progressIntervalRef.current = setInterval(updateStats, 1000)

    return () => {
      isMounted = false
      cleanup()
    }
  }, [magnetUri, updateStats, cleanup])

  // Video element event handlers
  const handleCanPlay = () => {
    setStatus('ready')
  }

  const handleWaiting = () => {
    if (status === 'ready') {
      setStatus('buffering')
    }
  }

  const handlePlaying = () => {
    setStatus('ready')
  }

  const getStatusMessage = () => {
    switch (status) {
      case 'initializing':
        return 'Initializing torrent client...'
      case 'finding-peers':
        return 'Finding peers...'
      case 'downloading':
        return `Downloading: ${stats.progress.toFixed(1)}% • ${formatSpeed(stats.downloadSpeed)}`
      case 'buffering':
        return `Buffering: ${stats.bufferPercent.toFixed(1)}% ready`
      case 'ready':
        return `Playing • ${stats.peers} peers • ${formatSpeed(stats.uploadSpeed)} up`
      case 'error':
        return 'Failed to load'
      default:
        return 'Loading...'
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'ready':
        return 'text-green-400'
      case 'error':
        return 'text-red-400'
      case 'downloading':
      case 'buffering':
        return 'text-yellow-400'
      default:
        return 'text-gray-400'
    }
  }

  return (
    <div className="relative w-full overflow-hidden rounded-lg bg-black">
      {/* Loading/Status Overlay */}
      {(status === 'initializing' || status === 'finding-peers' || status === 'downloading') && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/90">
          <div className="mb-4 h-16 w-16 animate-spin rounded-full border-4 border-[var(--accent)] border-t-transparent" />
          <p className="mb-2 text-lg font-medium text-white">{getStatusMessage()}</p>
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span>{stats.peers} peers</span>
            <span>•</span>
            <span>{formatFileSize(stats.downloaded)} / {formatFileSize(stats.total)}</span>
            {stats.timeRemaining > 0 && (
              <>
                <span>•</span>
                <span>{formatTimeRemaining(stats.timeRemaining)} remaining</span>
              </>
            )}
          </div>
          {/* Progress bar */}
          <div className="mt-4 h-2 w-64 overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${stats.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Buffering Overlay */}
      {status === 'buffering' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60">
          <div className="mb-3 h-12 w-12 animate-spin rounded-full border-3 border-[var(--accent)] border-t-transparent" />
          <p className="text-white">{getStatusMessage()}</p>
          <div className="mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full bg-yellow-500 transition-all duration-300"
              style={{ width: `${stats.bufferPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="flex aspect-video items-center justify-center bg-[var(--bg-surface)]">
          <div className="text-center">
            <div className="mb-3 flex justify-center">
              <svg className="h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="mb-2 text-lg font-medium text-red-400">Failed to load video</p>
            <p className="max-w-md px-4 text-sm text-[var(--text-muted)]">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Status Bar */}
      {status !== 'error' && (
        <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/80 to-transparent px-4 py-2">
          <div className="flex items-center justify-between text-xs">
            <span className={getStatusColor()}>{getStatusMessage()}</span>
            {status !== 'initializing' && status !== 'finding-peers' && (
              <span className="text-gray-400">
                {formatSpeed(stats.downloadSpeed)} ↓ {formatSpeed(stats.uploadSpeed)} ↑
              </span>
            )}
          </div>
        </div>
      )}

      {/* Video Element */}
      <video
        ref={videoRef}
        className="aspect-video w-full"
        controls={status === 'ready' || status === 'buffering'}
        playsInline
        onCanPlay={handleCanPlay}
        onWaiting={handleWaiting}
        onPlaying={handlePlaying}
        poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
      />
    </div>
  )
}
