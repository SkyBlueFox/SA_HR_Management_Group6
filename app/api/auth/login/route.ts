import { NextResponse } from 'next/server';
import { UserController } from '../../../controllers/user.controller';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const result = await UserController.login(email, password);

    if (!result.ok) {
      const fail = result as { ok: false; status: number; message: string };
      return NextResponse.json(
        { ok: false, message: fail.message },
        { status: fail.status }
      );
    }

    const { user, token, expMs, maxAge } = result;
    const res = NextResponse.json({ ok: true, role: user.role, name: user.name, user_id: user.user_id,  });

    res.cookies.set('session_token', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge });
    res.cookies.set('session_exp', String(expMs), { httpOnly: false, sameSite: 'lax', path: '/', maxAge });
    res.cookies.set('role', user.role.toLocaleUpperCase(), { httpOnly: false, sameSite: 'lax', path: '/', maxAge });
    res.cookies.set('user_id', String(user.user_id), {httpOnly: false, sameSite: 'lax',path: '/',maxAge,});

    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 });
  }
}
