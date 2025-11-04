import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../auth/[...nextauth]/route'
import { EvaluationController } from '../../../../controllers/evaluation.controller'

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const url = new URL(req.url)
    const empId = Number(url.searchParams.get('employee_id'))
    if (!empId)
      return NextResponse.json({ ok: false, message: 'employee_id is required' }, { status: 400 })

    const data = await EvaluationController.getAttendanceSummaryAuto(empId)
    console.log('attendance result:', data)
    return NextResponse.json({ ok: true, data })

  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
