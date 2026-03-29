'use client'

// WebTorrent types - re-export for consumers
export interface TorrentFileInfo {
  name: string
  length: number
  path: string
}

export interface TorrentProgress {
  progress: number
  downloaded: number
  total: number
  downloadSpeed: number
  uploadSpeed: number
  peers: number
  numPeers: number
}

export interface VideoFile {
  name: string
  length: number
  renderTo: (element: HTMLElement, options?: object) => void
  getBlobURL: (callback: (err: Error | null, url: string | null) => void) => void
  streamTo: (element: HTMLVideoElement) => void
}

export interface TorrentInstance {
  infoHash: string
  magnetURI: string
  files: VideoFile[]
  length: number
  numPeers: number
  progress: number
  downloaded: number
  uploadSpeed: number
  downloadSpeed: number
  timeRemaining: number
  ratio: number
  on: (event: string, callback: (...args: any[]) => void) => void
  once: (event: string, callback: (...args: any[]) => void) => void
  off: (event: string, callback: (...args: any[]) => void) => void
  destroy: (callback?: () => void) => void
  removeListener: (event: string, callback: (...args: any[]) => void) => void
}

export interface WebTorrentClient {
  add: (magnetUri: string, options?: object, callback?: (torrent: TorrentInstance) => void) => TorrentInstance
  remove: (magnetUri: string, callback?: () => void) => void
  destroy: (callback?: () => void) => void
  on: (event: string, callback: (...args: any[]) => void) => void
}

// Lazy load WebTorrent - only on client
let WebTorrentModule: any = null

async function getWebTorrent(): Promise<any> {
  if (typeof window === 'undefined') {
    throw new Error('WebTorrent can only be used in the browser')
  }
  
  if (!WebTorrentModule) {
    WebTorrentModule = (await import('webtorrent')).default
  }
  return WebTorrentModule
}

// Public WebRTC trackers for browser WebTorrent
const DEFAULT_TRACKERS = [
  'wss://tracker.openwebtorrent.com',
  'wss://tracker.webtorrent.dev',
  'wss://tracker.btorrent.xyz',
]

// Video file extensions we support
const VIDEO_EXTENSIONS = /\.(mp4|mkv|avi|mov|webm|ogv|ogg)$/i

/**
 * Create a WebTorrent client with configured WebRTC trackers
 */
export async function createClient(): Promise<WebTorrentClient> {
  const WebTorrent = await getWebTorrent()
  
  const client = new WebTorrent({
    tracker: {
      wss: DEFAULT_TRACKERS,
    },
  }) as unknown as WebTorrentClient

  return client
}

/**
 * Find the largest video file in a torrent
 */
export function findVideoFile(files: any[]): any | null {
  if (!files || files.length === 0) return null

  const videoFiles = files.filter((f) => VIDEO_EXTENSIONS.test(f.name))

  if (videoFiles.length === 0) return null

  // Return the largest video file (likely the main content)
  return videoFiles.reduce((largest, file) => 
    (file.length > largest.length ? file : largest), videoFiles[0])
}

/**
 * Check if a file name is a video file
 */
export function isVideoFile(filename: string): boolean {
  return VIDEO_EXTENSIONS.test(filename)
}

/**
 * Get formatted file size string
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'

  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const k = 1024
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${units[i]}`
}

/**
 * Get formatted speed string (bytes/sec to human readable)
 */
export function formatSpeed(bytesPerSecond: number): string {
  if (bytesPerSecond === 0) return '0 B/s'

  const units = ['B/s', 'KB/s', 'MB/s', 'GB/s']
  const k = 1024
  const i = Math.min(Math.floor(Math.log(bytesPerSecond) / Math.log(k)), units.length - 1)

  return `${(bytesPerSecond / Math.pow(k, i)).toFixed(1)} ${units[i]}`
}

/**
 * Get download progress information from a torrent
 */
export function getTorrentProgress(torrent: TorrentInstance): TorrentProgress {
  return {
    progress: Math.round(torrent.progress * 1000) / 10,
    downloaded: torrent.downloaded,
    total: torrent.length || 0,
    downloadSpeed: torrent.downloadSpeed || 0,
    uploadSpeed: torrent.uploadSpeed || 0,
    peers: torrent.numPeers,
    numPeers: torrent.numPeers,
  }
}

/**
 * Format time remaining in seconds to human readable string
 */
export function formatTimeRemaining(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return 'Unknown'

  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)

  if (hrs > 0) {
    return `${hrs}h ${mins}m`
  } else if (mins > 0) {
    return `${mins}m ${secs}s`
  } else {
    return `${secs}s`
  }
}

/**
 * Get buffer status for video streaming
 */
export function getBufferStatus(videoElement: HTMLVideoElement): {
  buffered: number
  current: number
  total: number
} {
  if (!videoElement || !videoElement.buffered) {
    return { buffered: 0, current: 0, total: 0 }
  }

  const buffered = videoElement.buffered
  const currentTime = videoElement.currentTime

  if (buffered.length === 0) {
    return { buffered: 0, current: currentTime, total: videoElement.duration || 0 }
  }

  let bufferedEnd = 0
  for (let i = 0; i < buffered.length; i++) {
    if (buffered.start(i) <= currentTime && buffered.end(i) >= currentTime) {
      bufferedEnd = buffered.end(i)
      break
    }
  }

  const duration = videoElement.duration || 0
  const bufferedPercent = duration > 0 ? (bufferedEnd / duration) * 100 : 0

  return {
    buffered: Math.round(bufferedPercent * 10) / 10,
    current: currentTime,
    total: duration,
  }
}
