import { NextResponse } from 'next/server'

const YTS_APIS = [
  'https://yts.lt',
  'https://yts.am',
  'https://yts.ag',
  'https://yts.mx',
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  
  if (!id) {
    return NextResponse.json({ error: 'Missing movie id' }, { status: 400 })
  }
  
  const errors: string[] = []
  
  for (const baseUrl of YTS_APIS) {
    try {
      const url = `${baseUrl}/api/v2/movie_details.json?movie_id=${id}&with_images=true&with_cast=true`
      
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux) AppleWebKit/534.30 (KHTML, like Gecko) PT/4.4.0',
          'Accept': 'application/json',
        },
        next: { revalidate: 300 }, // Cache for 5 minutes
      })

      if (!res.ok) {
        errors.push(`${baseUrl}: HTTP ${res.status}`)
        continue
      }

      const data = await res.json()
      
      if (data.status !== 'ok') {
        errors.push(`${baseUrl}: status ${data.status}`)
        continue
      }

      return NextResponse.json(data)
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e)
      errors.push(`${baseUrl}: ${errorMsg}`)
      continue
    }
  }
  
  return NextResponse.json(
    { status: 'error', status_message: `All APIs failed: ${errors.join('; ')}` },
    { status: 500 }
  )
}
