import { NextResponse } from 'next/server';
import { createDepartmentController } from '../../../../controllers/department.controller';
import { verifySession } from '../../../../lib/auth';

export async function POST(req: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
  }

  return createDepartmentController(req);
}
