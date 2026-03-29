'use client'

export function Skeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
      {Array.from({ length: 18 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="poster-aspect skeleton rounded-lg" />
          <div className="h-4 w-3/4 skeleton rounded" />
          <div className="h-3 w-1/2 skeleton rounded" />
        </div>
      ))}
    </div>
  )
}
