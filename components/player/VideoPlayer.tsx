'use client'

import { useEffect, useRef, useState } from 'react'

interface VideoPlayerProps {
  magnetUri: string
}

export function VideoPlayer({ magnetUri }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [progress, setProgress] = useState(0)
  const [peers, setPeers] = useState(0)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    let client: any = null
    let torrent: any = null

    const loadWebTorrent = async () => {
      try {
        // Dynamic import to avoid SSR issues
        const WebTorrent = (await import('webtorrent')).default
        
        client = new WebTorrent()
        
        client.add(magnetUri, (t: any) => {
          torrent = t
          
          // Find video file
          const videoFile = t.files.find((f: any) => 
            f.name.match(/\.(mp4|mkv|avi|mov)$/i)
          )
          
          if (!videoFile) {
            setError('No video file found in torrent')
            setStatus('error')
            return
          }

          // Render to video element
          videoFile.renderTo(videoRef.current!, {
            autoplay: false,
            controls: true,
          })
          
          setStatus('ready')
          
          // Update progress
          const updateProgress = () => {
            setProgress(t.progress * 100)
            setPeers(t.numPeers)
          }
          
          t.on('download', updateProgress)
          updateProgress()
        })
        
        client.on('error', (err: Error) => {
          console.error('WebTorrent error:', err)
          setError(err.message)
          setStatus('error')
        })
        
      } catch (err) {
        console.error('Failed to load WebTorrent:', err)
        setError('Failed to initialize torrent client')
        setStatus('error')
      }
    }

    loadWebTorrent()

    return () => {
      if (torrent) torrent.destroy()
      if (client) client.destroy()
    }
  }, [magnetUri])

  return (
    <div className="relative w-full overflow-hidden rounded-lg bg-black">
      {status === 'loading' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80">
          <div className="mb-2 h-12 w-12 animate-spin rounded-full border-4 border-[var(--accent)] border-t-transparent" />
          <p className="text-sm text-white">Loading torrent...</p>
          <p className="text-xs text-gray-400">{Math.round(progress)}% • {peers} peers</p>
        </div>
      )}
      
      {status === 'error' && (
        <div className="flex aspect-video items-center justify-center bg-[var(--bg-surface)]">
          <div className="text-center">
            <p className="mb-2 text-red-400">Failed to load video</p>
            <p className="max-w-md text-xs text-[var(--text-muted)]">{error}</p>
          </div>
        </div>
      )}
      
      <video
        ref={videoRef}
        className="aspect-video w-full"
        controls={status === 'ready'}
        playsInline
      />
    </div>
  )
}
