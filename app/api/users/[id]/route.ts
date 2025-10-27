import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { UserController } from '../../../controllers/user.controller';
import { verifySession } from '../../../lib/auth';

export async function GET(req, { params }) {
  try {
    const session = await verifySession();
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
    
    const { id } = params;
    const cookieStore = cookies();
    const role = cookieStore.get('role')?.value;
    const currentUserId = cookieStore.get('user_id')?.value;

    const result = await UserController.getUserById(id, role, currentUserId);

    return NextResponse.json(
      result.ok ? result.data : { message: result.message },
      { status: result.status }
    );

  } catch (err) {
    console.error('Get user error:', err);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
}
