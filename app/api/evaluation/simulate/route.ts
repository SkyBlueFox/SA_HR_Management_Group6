import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { EvaluationController } from '../../../controllers/evaluation.controller'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const round_id = Number(searchParams.get('round_id'))
  if (!round_id)
    return NextResponse.json({ ok: false, message: 'Missing round_id' }, { status: 400 })

  const result = await EvaluationController.simulate(round_id)
  return NextResponse.json(result)
}
