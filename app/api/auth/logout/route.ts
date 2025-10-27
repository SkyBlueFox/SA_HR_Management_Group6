import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL('/', req.url));
  res.cookies.delete('session_token');
  res.cookies.delete('session_exp');
  res.cookies.delete('role');
  return res;
}
