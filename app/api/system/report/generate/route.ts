import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../auth/[...nextauth]/route'
import { SystemController } from '../../../../controllers/system.controller'
export const runtime = 'nodejs'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  const role = session.user.role?.toLowerCase()
  if (!['hr', 'lead'].includes(role))
    return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })

  try {
    const { evaluation_id, filters } = await req.json()
    if (!evaluation_id)
      return NextResponse.json({ ok: false, message: 'Missing evaluation_id' }, { status: 400 })

    const result = await SystemController.generateReport(
      evaluation_id,
      filters,
      session.user.name
    )
    return NextResponse.json(result, { status: result.status || 200 })
  } catch (err: any) {
    console.error('Generate report error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
