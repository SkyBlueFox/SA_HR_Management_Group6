
import { NextResponse } from 'next/server';
import { HRController } from '../../controllers/hr.controller';
import { authOptions } from "../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"


// แสดง user
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const userRole = session.user.role?.toLowerCase()
    if (userRole !== 'hr' && userRole !== 'lead')
      return NextResponse.json({ ok: false, message: 'Forbidden', role: userRole }, { status: 403 })

    const { searchParams } = new URL(req.url)
    const role = searchParams.get('role') || undefined
    const departmentId = searchParams.get('department_id')
      ? Number(searchParams.get('department_id'))
      : undefined
    const page = Number(searchParams.get('page')) || 1
    const limit = Number(searchParams.get('limit')) || 50

    const result = await HRController.listUsers({ role, departmentId, page, limit })

    return NextResponse.json({ ok: true, data: result })
  } catch (err) {
    console.error('List users error:', err)
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 })
  }
}





//เปลี่ยนรหัสผ่าน user
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const { user_id, old_password, new_password } = await req.json()
    const role = session.user.role?.toLowerCase()
    const currentUserId = Number(session.user.id)

    if (role !== 'hr' && currentUserId !== Number(user_id))
      return NextResponse.json(
        { ok: false, message: 'Forbidden: cannot change others password' },
        { status: 403 }
      )

    const result = await HRController.changePassword(
      Number(user_id),
      old_password,
      new_password
    )

    return NextResponse.json(result, { status: result.status || 200 })
  } catch (err: any) {
    console.error('Change password error:', err)
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 })
  }
}


