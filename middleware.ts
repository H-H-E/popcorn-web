import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PASSWORD = '6789998212'
const COOKIE_NAME = 'popcorn-auth'

export function middleware(request: NextRequest) {
  // Skip password check for static assets and API
  if (
    request.nextUrl.pathname.startsWith('/_next/') ||
    request.nextUrl.pathname.startsWith('/api/') ||
    request.nextUrl.pathname.startsWith('/favicon') ||
    request.nextUrl.pathname.match(/\.(jpg|jpeg|png|gif|ico|svg|css|js)$/)
  ) {
    return NextResponse.next()
  }

  // Check for auth cookie
  const authCookie = request.cookies.get(COOKIE_NAME)
  if (authCookie?.value === PASSWORD) {
    return NextResponse.next()
  }

  // Check for password in query param (for sharing)
  const url = new URL(request.url)
  const passParam = url.searchParams.get('pass')
  if (passParam === PASSWORD) {
    // Set cookie and redirect to clean URL
    const response = NextResponse.redirect(new URL(url.pathname, request.url))
    response.cookies.set(COOKIE_NAME, PASSWORD, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })
    return response
  }

  // Show password page
  if (url.pathname !== '/password') {
    return NextResponse.redirect(new URL('/password', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|password).*)'],
}
