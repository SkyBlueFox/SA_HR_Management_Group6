import { NextResponse } from 'next/server';
import { getAllLead } from '../../../../controllers/user.controller';
import { verifySession } from '../../../../lib/auth';

export async function GET() {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
  }

  const data = await getAllLead();
  return NextResponse.json({ ok: true, data }, { status: 200 });
}





