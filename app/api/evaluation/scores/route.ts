import { NextResponse } from 'next/server'
import { EvaluationModel } from '../../../models/evaluation.model'


//บันทึกคะแนน
export async function POST(req: Request) {
  try {
    const { evaluation_id, scores } = await req.json()
    await EvaluationModel.updateScores(evaluation_id, scores)
    return NextResponse.json({ ok: true, message: 'บันทึกคะแนนเรียบร้อย' })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
