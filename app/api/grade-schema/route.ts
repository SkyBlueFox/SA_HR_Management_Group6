import { NextResponse } from 'next/server'
import { EvaluationController } from '../../controllers/evaluation.controller'
import { authOptions } from '../auth/[...nextauth]/route'
import { getServerSession } from 'next-auth'

// ─── ดูชุดประเมิน ───────────────────────────────
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    await EvaluationController.ensureDefaultSchema()

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') || undefined
    const result = await EvaluationController.listSchemas()
    return NextResponse.json({ ok: true, data: result })
  } catch (err: any) {
    console.error('GET /api/grade-schema error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}

// ─── อัปเดตน้ำหนักหัวข้อ ─────────────────────────
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const role = session.user.role?.toLowerCase()
    if (role !== 'hr')
      return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })

    await EvaluationController.ensureDefaultSchema()

    const body = await req.json()
    if (!body?.items || !Array.isArray(body.items) || body.items.length === 0)
      return NextResponse.json(
        { ok: false, message: 'ต้องส่งรายการหัวข้อ (items)' },
        { status: 400 }
      )

    const result = await EvaluationController.createSchemaWithItems(body)
    return NextResponse.json({ ok: true, data: result })
  } catch (err: any) {
    console.error('POST /api/grade-schema error:', err)
    return NextResponse.json({ ok: false, message: err.message || 'Server error' }, { status: 500 })
  }
}



