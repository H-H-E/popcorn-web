import { Metadata } from 'next'
import WatchPageClient from './WatchPageClient'

// Required for static export with dynamic routes
export function generateStaticParams() {
  return [
    { id: 'movie-tt1234567' },
    { id: 'show-12345' }
  ]
}

export const metadata: Metadata = {
  title: 'Watch - Popcorn Web',
  description: 'Watch movies and shows',
}

export default function WatchPage() {
  return <WatchPageClient />
}
