import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Popcorn Web',
  description: 'Stream movies and shows in your browser',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <nav className="sticky top-0 z-50 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/95 backdrop-blur">
          <div className="flex h-14 items-center gap-8 px-6">
            <a href="/" className="flex items-center gap-2 text-xl font-bold text-[var(--accent)]">
              <span>🍿</span>
              <span>Popcorn Web</span>
            </a>
            <div className="flex gap-1">
              <NavLink href="/movies">Movies</NavLink>
              <NavLink href="/series">Series</NavLink>
            </div>
          </div>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="rounded-md px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
    >
      {children}
    </a>
  )
}
