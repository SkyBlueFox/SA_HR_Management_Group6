import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { SystemController } from '../../../controllers/system.controller'

// export const runtime = 'nodejs'

// export async function GET() {
//   const session = await getServerSession(authOptions)
//   if (!session)
//     return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

//   return SystemController.listNotifications(session)
// }

// export async function POST(req: Request) {
//   try {
//     const session = await getServerSession(authOptions)
//     if (!session)
//       return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

//     const body = await req.json()

//     if (body.event === 'mini_review' && body.round_id)
//       return SystemController.createMiniReview(body.round_id)

//     return SystemController.createNotification(req)
//   } catch (err: any) {
//     console.error('POST /api/system/notification error:', err)
//     return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
//   }
// }











// ดึง 3 รายการแจ้งเตือนล่าสุดของผู้ใช้
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const user = session.user
    const recipient = user.role?.toLowerCase() || String(user.id)
    const result = await SystemController.getRecentNotifications(recipient)
    return NextResponse.json(result)
  } catch (err) {
    console.error('GET /api/notification error:', err)
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 })
  }
}

// เพิ่มแจ้งเตือนใหม่ (ใช้ตอนสร้างรอบ, mini-review, report)
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { round_id = null, recipients, event, channel = 'system' } = body

    if (!recipients || !event)
      return NextResponse.json({ ok: false, message: 'Missing required fields' }, { status: 400 })

    const result = await SystemController.addNotification({
      round_id,
      recipients,
      event,
      channel
    })

    return NextResponse.json(result)
  } catch (err) {
    console.error('POST /api/notification error:', err)
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 })
  }
}

// อัปเดตสถานะแจ้งเตือนเป็น sent
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const { notify_id } = await req.json()
    if (!notify_id)
      return NextResponse.json({ ok: false, message: 'Missing notify_id' }, { status: 400 })

    const result = await SystemController.markAsSent(Number(notify_id))
    return NextResponse.json(result)
  } catch (err) {
    console.error('PATCH /api/notification error:', err)
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 })
  }
}
