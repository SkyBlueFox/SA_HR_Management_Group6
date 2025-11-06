import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { EvaluationController } from '../../../controllers/evaluation.controller'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const evaluationIdParam = searchParams.get('evaluation_id')
  const evaluation_id = evaluationIdParam ? Number(evaluationIdParam) : undefined

  try {
    const result = await EvaluationController.getScoreSummary(evaluation_id)
    return NextResponse.json(result, { status: result.ok ? 200 : 500 })
  } catch (err: any) {
    console.error('GET /api/evaluation/scores error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}



//บันทึกคะแนน
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const role = session.user.role?.toLowerCase()
    if (role !== 'lead' && role !== 'hr')
      return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })

    const { evaluation_id, scores, comment } = await req.json()

    await EvaluationController.updateScores(evaluation_id, scores, comment)

    return NextResponse.json({ ok: true, message: 'บันทึกคะแนนเรียบร้อย' })
  } catch (err: any) {
    console.error('Error saving scores:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}

