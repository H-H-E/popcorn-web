'use client'

export interface Torrent {
  url: string
  magnet: string
  source: string
  provider: string
  size: number
  filesize: string
  seed: number
  peer: number
}

export interface Movie {
  type: 'movie'
  imdb_id: string
  title: string
  year: number
  genre: string[]
  rating: number
  runtime: number
  images?: string
  image: string
  cover: string
  backdrop: string
  poster: string
  synopsis: string
  trailer: string | false
  certification: string
  torrents: Record<string, Torrent>
  defaultAudio: string
  langs: Record<string, Record<string, Torrent>>
}

export interface Show {
  type: 'show'
  tvdb_id: string
  imdb_id: string
  title: string
  year: number
  rating: number
  synopsis: string
  poster: string
  backdrop: string
  genres: string[]
  status: string
  runtime: number
  images?: {
    poster?: string
    fanart?: string
    banner?: string
  }
}

export interface Filters {
  genres: string[]
  sorters: string[]
  types: string[]
  ratings: string[]
}

export interface FilterState {
  genre?: string
  sort?: string
  quality?: string
  rating?: string
  order?: number
  page?: number
  keywords?: string
  sorter?: string
  type?: string
}

export interface FetchResponse<T> {
  results: T[]
  hasMore: boolean
}
