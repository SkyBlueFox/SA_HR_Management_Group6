import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { UserController } from '../../controllers/user.controller';
import { verifySession } from '../../lib/auth';

export async function GET(req: Request) {
  try {
    const session = await verifySession();
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
      
    const role = cookies().get('role')?.value;
    const { searchParams } = new URL(req.url);
    const roleFilter = searchParams.get('role');
    const result = await UserController.listUsers(role, roleFilter);

    return NextResponse.json(result.data, { status: result.status });
  } catch (err) {
    console.error('List users error:', err);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}

