import { NextResponse } from 'next/server';
import { authOptions } from "../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"
import { listDepartmentController } from '../../controllers/department.controller';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

  return listDepartmentController();
}
