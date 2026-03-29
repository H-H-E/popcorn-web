import { NextResponse } from 'next/server'

const TV_APIS = [
  'https://popcorn-time-api.com',
  'https://tv-v2.api-fetch.website',
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const page = searchParams.get('page') || '1'
  
  // Build query params for TV API
  const params = new URLSearchParams()
  searchParams.forEach((value, key) => {
    if (key !== 'page') params.set(key, value)
  })
  
  const errors: string[] = []
  
  for (const baseUrl of TV_APIS) {
    try {
      const url = `${baseUrl}/shows/${page}?${params.toString()}`
      
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux) AppleWebKit/534.30 (KHTML, like Gecko) PT/4.4.0',
          'Accept': 'application/json',
        },
        next: { revalidate: 60 },
      })

      if (!res.ok) {
        errors.push(`${baseUrl}: HTTP ${res.status}`)
        continue
      }

      const data = await res.json()
      return NextResponse.json(data)
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e)
      errors.push(`${baseUrl}: ${errorMsg}`)
      continue
    }
  }
  
  return NextResponse.json(
    { error: `All APIs failed: ${errors.join('; ')}` },
    { status: 500 }
  )
}
