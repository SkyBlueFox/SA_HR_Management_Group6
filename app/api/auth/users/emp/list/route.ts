import { NextResponse } from 'next/server';
import { getAllEmployees } from '../../../../../controllers/user.controller';
import { verifySession } from '../../../../../lib/auth';

export async function GET() {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
  }

  const data = await getAllEmployees();
  return NextResponse.json({ ok: true, data }, { status: 200 });
}
