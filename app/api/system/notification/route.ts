import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { SystemController } from '../../../controllers/system.controller'

export const runtime = 'nodejs'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  return SystemController.listNotifications(session)
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const body = await req.json()

    if (body.event === 'mini_review' && body.round_id)
      return SystemController.createMiniReview(body.round_id)

    return SystemController.createNotification(req)
  } catch (err: any) {
    console.error('POST /api/system/notification error:', err)
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
  }
}
