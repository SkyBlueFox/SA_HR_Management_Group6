import { NextResponse } from 'next/server';
import { POST as updateEmployee } from '../../../../../controllers/employee.controller';

export async function POST(req) {
  const s = req.cookies.get('session_token')?.value;
  if (!s)
    return NextResponse.json(
      { ok: false, message: 'Unauthorized' },
      { status: 401 }
    );

  return updateEmployee(req);
}
