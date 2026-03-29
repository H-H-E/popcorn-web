export interface Movie {
  imdb_id: string
  title: string
  year: number
  rating: number
  runtime: number
  synopsis: string
  poster: string
  backdrop: string
  genres: string[]
  torrents: Record<string, Torrent>
}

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

export interface Show {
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
  page?: number
  keywords?: string
}
