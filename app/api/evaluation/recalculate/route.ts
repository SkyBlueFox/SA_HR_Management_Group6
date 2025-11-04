import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { EvaluationController } from '../../../controllers/evaluation.controller'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const role = session.user.role?.toLowerCase()
    if (role !== 'hr')
      return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })

    const { round_id } = await req.json().catch(() => ({ round_id: null }))
    const result = await EvaluationController.recalculateAll(round_id)
    return NextResponse.json(result)
  } catch (err: any) {
    console.error('Recalculate error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
