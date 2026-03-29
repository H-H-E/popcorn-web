'use client'

import './globals.css'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Film, Tv, Popcorn } from 'lucide-react'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <nav className="sticky top-0 z-50 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/95 backdrop-blur">
          <div className="flex h-14 items-center gap-8 px-4 md:px-6">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]">
              <Popcorn className="h-6 w-6" />
              <span className="hidden sm:inline">Popcorn Web</span>
            </Link>
            <div className="flex gap-1">
              <NavLink href="/movies" icon={<Film className="h-4 w-4" />}>
                Movies
              </NavLink>
              <NavLink href="/series" icon={<Tv className="h-4 w-4" />}>
                Series
              </NavLink>
            </div>
          </div>
        </nav>
        <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
      </body>
    </html>
  )
}

function NavLink({ href, children, icon }: { href: string; children: React.ReactNode; icon: React.ReactNode }) {
  const pathname = usePathname()
  const isActive = pathname === href || pathname.startsWith(`${href}/`)

  return (
    <Link
      href={href}
      className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all ${
        isActive
          ? 'bg-[var(--accent)]/20 text-[var(--accent)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
      }`}
    >
      {icon}
      {children}
    </Link>
  )
}
