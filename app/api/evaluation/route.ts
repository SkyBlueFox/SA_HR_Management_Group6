
import { NextResponse } from 'next/server';
import { authOptions } from "../auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { EvalRoundController } from '../../controllers/evalround.controller';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const role = session.user.role?.toLowerCase()
    if (role !== 'hr' && role !== 'lead')
      return NextResponse.json({ ok: false, message: 'Forbidden', role }, { status: 403 })

    const result = await EvalRoundController.listRounds()
    return NextResponse.json(result, { status: result.status })
  } catch (err) {
    console.error('List rounds error:', err)
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 })
  }
}


