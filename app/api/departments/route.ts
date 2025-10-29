import { NextResponse } from 'next/server';
import { authOptions } from "../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"
import { listDepartment } from '../../controllers/department.controller';
import { DepartmentController } from '../../controllers/department.controller';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

  return listDepartment();
}


//เพิ่มแผนกใหม่พร้อมผูกหัวหน้าแผนก
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
   
    const { department_name, lead_id } = await req.json();
    const role = session.user.role?.toLowerCase()
    if (role?.toLowerCase() !== 'hr') return { ok: false, status: 403, message: 'Forbidden: HR only' };
    

    const result = await DepartmentController.createDepartment(
      department_name,
      lead_id,
    );

    return NextResponse.json(result, { status: result.status });
  } catch (err) {
    console.error('Create department error:', err);
    return NextResponse.json(
      { ok: false, message: 'Server error' },
      { status: 500 }
    );
  }
}