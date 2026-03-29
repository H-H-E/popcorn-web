'use client'

import Link from 'next/link'
import { Film, Tv, Popcorn, Sparkles } from 'lucide-react'

export default function Home() {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center p-6">
      <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-[var(--accent)]/10">
        <Popcorn className="h-12 w-12 text-[var(--accent)]" />
      </div>
      
      <h1 className="mb-2 text-center text-4xl font-bold text-[var(--accent)] md:text-5xl">
        Popcorn Web
      </h1>
      
      <p className="mb-8 text-center text-lg text-[var(--text-muted)]">
        Stream movies and shows in your browser
      </p>
      
      <div className="flex flex-col gap-4 sm:flex-row">
        <Link
          href="/movies"
          className="group flex items-center gap-3 rounded-lg bg-[var(--accent)] px-8 py-4 font-semibold text-black transition-all hover:bg-[var(--accent-hover)] hover:scale-105 hover:shadow-lg hover:shadow-[var(--accent)]/20"
        >
          <Film className="h-5 w-5" />
          <span>Browse Movies</span>
          <Sparkles className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
        </Link>
        
        <Link
          href="/series"
          className="group flex items-center gap-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-8 py-4 font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--accent)]/50 hover:bg-[var(--bg-elevated)] hover:scale-105"
        >
          <Tv className="h-5 w-5" />
          <span>Browse Series</span>
        </Link>
      </div>
      
      <div className="mt-12 flex gap-8 text-sm text-[var(--text-muted)]">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-[var(--success)]" />
          <span>No registration required</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-[var(--success)]" />
          <span>HD quality</span>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <div className="h-2 w-2 rounded-full bg-[var(--success)]" />
          <span>Instant streaming</span>
        </div>
      </div>
    </div>
  )
}
