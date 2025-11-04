import { NextResponse } from 'next/server'
import { EvaluationController } from '../../../controllers/evaluation.controller'

export async function GET(_: Request, { params }: { params: { evaluation_id: string } }) {
  try {
    const data = await EvaluationController.getEvaluationDetail(Number(params.evaluation_id))
    return NextResponse.json({ ok: true, data })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
