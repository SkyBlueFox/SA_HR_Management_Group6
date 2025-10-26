import { NextResponse } from 'next/server';
import { loginController } from '../../../controllers/user.controller';

export async function POST(req: Request) {
  const { email, password } = await req.json();

  const result = await loginController(email, password);

  if (!result.ok) {
  const fail = result as { ok: false; status: number; message: string };
  return NextResponse.json(
    { ok: false, message: fail.message },
    { status: fail.status }
  );
}


  const { user, token, expMs, maxAge } = result;

  const res = NextResponse.json({ ok: true, role: user.role, name: user.name });
  res.cookies.set('session_token', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge });
  res.cookies.set('session_exp', String(expMs), { httpOnly: false, sameSite: 'lax', path: '/', maxAge });
  res.cookies.set('role', user.role, {
  httpOnly: false,
  sameSite: 'lax',
  path: '/',
  maxAge,
});

  return res;
}