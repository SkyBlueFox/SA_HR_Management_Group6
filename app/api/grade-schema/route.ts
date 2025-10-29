import { NextResponse } from 'next/server';
import { GradeController } from '../../controllers/grade.controller';
import { authOptions } from "../auth/[...nextauth]/route";
import { getServerSession } from "next-auth";

//ดูชุดประเมิน
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })


    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')  
    const result = await GradeController.listSchemas(status)
    return NextResponse.json({ ok: true, data: result }, { status: 200 })
  } catch (err: any) {
    console.error('Get grade error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}


//สร้างชุดประเมิน (พวกหัวข้อ)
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





