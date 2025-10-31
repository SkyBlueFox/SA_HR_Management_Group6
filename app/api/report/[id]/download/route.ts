import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../auth/[...nextauth]/route'
import { ReportController } from '../../../../controllers/report.controller'

export async function GET(req, { params }) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  const role = session.user.role?.toLowerCase()
  const id = Number(params.id)

  const result = await ReportController.downloadReport(id, role)
  if (!result.ok)
    return NextResponse.json({ ok: false, message: result.message }, { status: result.status })

  return new NextResponse(result.buffer, {
    headers: {
      'Content-Type': result.contentType,
      'Content-Disposition': `attachment; filename="${encodeURIComponent(result.fileName)}"`,
    },
  })
}
