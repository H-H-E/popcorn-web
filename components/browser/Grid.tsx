import { Card } from './Card'
import { Movie, Show } from '@/types'

interface GridProps {
  items: (Movie | Show)[]
  type: 'movie' | 'show'
}

export function Grid({ items, type }: GridProps) {
  if (items.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-[var(--text-muted)]">
        No items found
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((item) => (
        <Card key={type === 'movie' ? (item as Movie).imdb_id : (item as Show).tvdb_id} item={item} type={type} />
      ))}
    </div>
  )
}
