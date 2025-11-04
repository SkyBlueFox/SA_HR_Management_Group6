import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../../auth/[...nextauth]/route'
import { SystemController } from '../../../../../controllers/system.controller'

export const runtime = 'nodejs'

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  const role = session.user.role?.toLowerCase()
  if (!['hr', 'lead', 'employee'].includes(role))
    return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })

  const reportId = Number(params.id)
  if (isNaN(reportId))
    return NextResponse.json({ ok: false, message: 'Invalid report ID' }, { status: 400 })

  const result = await SystemController.downloadReport(reportId, role)

  if (!result.ok)
    return NextResponse.json({ ok: false, message: result.message }, { status: result.status })

  return new NextResponse(result.buffer, {
    headers: {
      'Content-Type': result.contentType,
      'Content-Disposition': `attachment; filename="${encodeURIComponent(result.fileName)}"`,
    },
  })
}
