import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { EvaluationController } from '../../../controllers/evalution.controller'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const role = session.user.role?.toLowerCase()
    if (role !== 'hr')
      return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })

    const { department_id, round_id, schema_id, max_score } = await req.json()

    const result = await EvaluationController.createBulkEvaluation({
      department_id,
      round_id,
      schema_id,
      //evaluator_id: session.user.id,
      max_score
    })

    return NextResponse.json(result, { status: 201 })
  } catch (err: any) {
    console.error('Bulk evaluation error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
