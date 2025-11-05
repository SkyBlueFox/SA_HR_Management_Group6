import { NextResponse } from 'next/server';
import { HRController } from '../../../../controllers/hr.controller';
import { authOptions } from "../../../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"


//เปลี่ยนรหัสผ่าน user
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const { old_password, new_password } = await req.json()
    const user_id = Number(params.id)
    const currentUserId = Number(session.user.id)
    const role = session.user.role?.toLowerCase()

    if (role !== 'hr' && currentUserId !== user_id)
      return NextResponse.json(
        { ok: false, message: 'Forbidden: cannot change others password' },
        { status: 403 }
      )

    const result = await HRController.changePassword(user_id, old_password, new_password)
    return NextResponse.json(result, { status: result.status || 200 })
  } catch (err) {
    console.error('Change password error:', err)
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 })
  }
}
