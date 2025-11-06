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

    const body = await req.json()
    const { mode, results } = body
    if (!mode || !Array.isArray(results))
      return NextResponse.json({ ok: false, message: 'Invalid payload' }, { status: 400 })

    const result = await EvaluationController.finalizeGradeProcess(mode, session.user.id, results)
    return NextResponse.json(result, { status: 200 })
  } catch (err: any) {
    console.error('Finalize grade error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
