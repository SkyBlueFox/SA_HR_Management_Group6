
import { NextResponse } from 'next/server';
import { authOptions } from "../auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { EvalRoundController } from '../../controllers/evalround.controller';

//ดูรอบประเมิน
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const role = session.user.role?.toLowerCase()
    if (role !== 'hr' && role !== 'lead')
      return NextResponse.json({ ok: false, message: 'Forbidden', role }, { status: 403 })

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const result = await EvalRoundController.listRounds(status)
    return NextResponse.json({ ok: true, data: result }, { status: 200 })
  } catch (err) {
    console.error('List rounds error:', err)
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 })
  }
}


