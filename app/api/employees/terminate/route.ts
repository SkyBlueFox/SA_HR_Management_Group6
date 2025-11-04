import { NextResponse } from 'next/server'
import { HRController } from '../../../controllers/hr.controller'
import { authOptions } from "../../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  const role = session.user.role?.toLowerCase()
  if (!['hr', 'lead'].includes(role))
    return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { employee_id, reason, terminated_date } = body

  const result = await HRController.terminateEmployee(employee_id, reason, terminated_date)
  return NextResponse.json(result, { status: result.status || 200 })
}
