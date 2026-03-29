import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6">
      <h1 className="mb-4 text-4xl font-bold text-[var(--accent)]">🍿 Popcorn Web</h1>
      <p className="mb-8 text-[var(--text-muted)]">Stream movies and shows in your browser</p>
      <div className="flex gap-4">
        <Link
          href="/movies"
          className="rounded-md bg-[var(--accent)] px-6 py-3 font-medium text-black transition-colors hover:bg-[var(--accent-hover)]"
        >
          Browse Movies
        </Link>
        <Link
          href="/series"
          className="rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] px-6 py-3 font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
        >
          Browse Series
        </Link>
      </div>
    </div>
  )
}
