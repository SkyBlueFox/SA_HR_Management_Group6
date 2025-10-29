import { NextResponse } from 'next/server';
import { GradeController } from '../../../controllers/grade.controller';
import { authOptions } from "../../auth/[...nextauth]/route";
import { getServerSession } from "next-auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

    const role = session.user.role?.toLowerCase();
    if (role !== 'hr')
      return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 });

    const body = await req.json();
    const result = await GradeController.createSchemaWithItems(body);

    return NextResponse.json({ ok: true, data: result }, { status: 201 });
  } catch (err: any) {
    console.error('Create schema error:', err);
    return NextResponse.json(
      { ok: false, message: err.message || 'Server error' },
      { status: 500 }
    );
  }
}





