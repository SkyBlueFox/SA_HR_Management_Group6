import { NextResponse } from 'next/server';
import { verifySession } from '../../../../../lib/auth';
import { getEmployeeById } from '../../../../../controllers/user.controller';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const s = await verifySession();
  if (!s)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

  const result = await getEmployeeById(Number(params.id));
  return NextResponse.json(result, { status: result.status });
}
