import { NextResponse } from 'next/server';
import { EvalRoundController } from '../../../controllers/evalround.controller';
import { authOptions } from "../../auth/[...nextauth]/route";
import { getServerSession } from "next-auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const { status, name, description, start_date, end_date } = await req.json()
    const currentRole = session.user.role?.toLowerCase()
    const created_by = session.user.id

    const result = await EvalRoundController.createRound(
      name,
      status,
      description,
      start_date,
      end_date,
      created_by,
      currentRole
    )

    return NextResponse.json(result, { status: result.status })
  } catch (err) {
    console.error('Create round error:', err)
    return NextResponse.json(
      { ok: false, message: 'Server error' },
      { status: 500 }
    )
  }
}





