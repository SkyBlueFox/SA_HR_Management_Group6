import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { ReportController } from '../../controllers/report.controller'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  const result = await ReportController.listReports()
  return NextResponse.json(result, { status: result.status })
}
