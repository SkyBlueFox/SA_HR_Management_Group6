import { NextResponse } from 'next/server';
import { authOptions } from "../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"
import { HRController } from '../../controllers/hr.controller'


export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  const result = await HRController.listDepartments()
  return NextResponse.json(result, { status: result.ok ? 200 : 500 })
}




//เพิ่มแผนกใหม่พร้อมผูกหัวหน้าแผนก
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
   
    const { department_name, lead_id } = await req.json();
    const role = session.user.role?.toLowerCase()
    if (role?.toLowerCase() !== 'hr') return { ok: false, status: 403, message: 'Forbidden: HR only' };
    

    const result = await HRController.createDepartment(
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