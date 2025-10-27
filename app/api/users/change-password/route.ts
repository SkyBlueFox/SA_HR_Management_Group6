import { NextResponse } from 'next/server';
import { UserController } from '../../../controllers/user.controller';
import { authOptions } from "../../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

    const { user_id, old_password, new_password } = await req.json();
    const role = session.user.role?.toLowerCase()
    const currentUserId = session.user.id
 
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
