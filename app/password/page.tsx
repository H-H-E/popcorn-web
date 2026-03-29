'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function PasswordPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (password === '6789998212') {
      // Set cookie via API route
      fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      }).then(() => {
        router.push('/')
        router.refresh()
      })
    } else {
      setError('Incorrect password')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
      <div className="w-full max-w-md rounded-lg bg-[var(--bg-surface)] p-8 shadow-xl">
        <div className="mb-6 text-center">
          <h1 className="mb-2 text-2xl font-bold text-[var(--text-primary)]">Popcorn Web</h1>
          <p className="text-sm text-[var(--text-muted)]">Enter password to continue</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded bg-[var(--bg-elevated)] px-4 py-3 text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none ring-1 ring-[var(--border-color)] focus:ring-[var(--accent)]"
            autoFocus
          />
          
          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}
          
          <button
            type="submit"
            className="w-full rounded bg-[var(--accent)] py-3 font-medium text-black transition-colors hover:bg-[#d4a700]"
          >
            Enter
          </button>
        </form>
      </div>
    </div>
  )
}
