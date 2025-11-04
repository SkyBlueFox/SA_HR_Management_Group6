import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { EvaluationController } from '../../../controllers/evaluation.controller'

export const runtime = 'nodejs'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  const userId = session.user.id
  try {
    const result = await EvaluationController.getMyResults(userId)
    return NextResponse.json({ ok: true, data: result })
  } catch (err: any) {
    console.error('getMyResults error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
