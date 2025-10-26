import { NextResponse } from 'next/server';
import { verifySession } from '../../../../lib/auth';
import { listDepartmentController } from '../../../../controllers/department.controller';

export async function GET(req: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
  }

  return listDepartmentController();
}
