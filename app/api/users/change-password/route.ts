import { NextResponse } from 'next/server';
import { UserController } from '../../../controllers/user.controller';
import { verifySession } from '../../../lib/auth';

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

    const { user_id, old_password, new_password } = await req.json();
    const cookie = req.headers.get('cookie') || '';
    const role = cookie
      .split(';')
      .map(c => c.trim())
      .find(c => c.startsWith('role='))
      ?.split('=')[1]
      ?.trim();

    const currentUserId = Number(
      cookie
        .split(';')
        .find(c => c.trim().startsWith('user_id='))
        ?.split('=')[1]
    );

 
    const result = await UserController.changePassword(
      Number(user_id),
      old_password,
      new_password,
      currentUserId,
      role
    );

    return NextResponse.json(result, { status: result.status });
  } catch (err) {
    console.error('Change password error:', err);
    return NextResponse.json(
      { ok: false, message: 'Server error' },
      { status: 500 }
    );
  }
}
