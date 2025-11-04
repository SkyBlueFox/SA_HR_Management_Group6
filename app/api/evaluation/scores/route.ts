import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { EvaluationController } from '../../../controllers/evaluation.controller'


//บันทึกคะแนน
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })
    const role = session.user.role?.toLowerCase()
    if (role !== 'lead' && role !== 'hr') return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })
    
    const { evaluation_id, scores } = await req.json()
    await EvaluationController.updateScores(evaluation_id, scores)
    return NextResponse.json({ ok: true, message: 'บันทึกคะแนนเรียบร้อย' })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
