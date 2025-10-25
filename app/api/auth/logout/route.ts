import { NextResponse } from 'next/server';

export async function GET() {
  const res = NextResponse.redirect('/');
  res.cookies.delete('session_token');
  res.cookies.delete('session_exp');
  return res;
}

export async function POST(req) {
  const res = NextResponse.redirect(new URL('/', req.url));
  res.cookies.delete('session_token');
  res.cookies.delete('session_exp');
  return res;
}

