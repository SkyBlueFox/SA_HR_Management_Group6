import { NextResponse } from 'next/server'

function logoutRedirect() {
  const res = NextResponse.redirect(new URL('/', 'http://localhost:3000'))
  res.cookies.set('token', '', {
    httpOnly: true, secure: true, sameSite: 'lax', path: '/', expires: new Date(0),
  })
  return res
}

export async function POST() { return logoutRedirect() }
export async function GET()  { return logoutRedirect() }
