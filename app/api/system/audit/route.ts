import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { SystemController } from '../../../controllers/system.controller'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  try {
    const result = await SystemController.listAuditLogs()
    return NextResponse.json(result, { status: result.status })
  } catch (err: any) {
    console.error('GET /audit error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const result = await SystemController.addAuditLog({
      ...body,
      updated_id: session.user.id
    })
    return NextResponse.json(result, { status: result.status })
  } catch (err: any) {
    console.error('POST /audit error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
