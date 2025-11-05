import { NextResponse } from 'next/server';
import { HRController } from '../../../controllers/hr.controller';
import { authOptions } from "../../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"

export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
    
    const { id } = params;
    const role = session.user.role?.toLowerCase()
    const currentUserId = session.user.id

    const result = await HRController.getUserById(id, role, currentUserId);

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



