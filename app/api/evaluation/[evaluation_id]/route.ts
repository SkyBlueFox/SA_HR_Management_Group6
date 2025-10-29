import { NextResponse } from 'next/server'
import { EvaluationModel } from '../../../models/evaluation.model'

export async function GET(_: Request, { params }: { params: { evaluation_id: string } }) {
  try {
    const data = await EvaluationModel.getEvaluationDetail(Number(params.evaluation_id))
    return NextResponse.json({ ok: true, data })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
