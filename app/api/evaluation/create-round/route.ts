import { NextResponse } from 'next/server';
import { EvalRoundController } from '../../../controllers/evalround.controller';
import { authOptions } from "../../auth/[...nextauth]/route";
import { getServerSession } from "next-auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const {round_name,  start_date, end_date,  status, description, } = await req.json()
    const currentRole = session.user.role?.toLowerCase()
    if (currentRole !== 'hr')  return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 });

    console.log(currentRole)

    const result = await EvalRoundController.createRound(
      round_name,
      start_date,
      end_date,
      status,
      description,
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





