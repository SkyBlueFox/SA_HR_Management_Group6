import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { EvaluationController } from '../../../controllers/evalution.controller';

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const role = session.user.role?.toLowerCase()
    if (role !== 'lead')
      return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })

    const leadId = session.user.id
    const result = await EvaluationController.listForLead(leadId)

    return NextResponse.json({ ok: true, data: result }, { status: 200 })
  } catch (err: any) {
    console.error('Get evaluations for lead error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
