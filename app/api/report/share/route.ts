import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { ReportController } from '../../../controllers/report.controller'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  const role = session.user.role?.toLowerCase()
  if (!['hr', 'lead'].includes(role))
    return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()
    const { report_id, scope, expire_at } = body

    if (!report_id)
      return NextResponse.json({ ok: false, message: 'Missing report_id' }, { status: 400 })

    const result = await ReportController.sendReports({
      report_id,
      scope,
      expire_at,
    })

    return NextResponse.json(result, { status: result.status || 200 })
  } catch (err: any) {
    console.error('Send report error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
