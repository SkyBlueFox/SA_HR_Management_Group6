
import { NextResponse } from 'next/server';
import { UserController } from '../../controllers/user.controller';
import { authOptions } from "../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"


// แสดง user
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

    const role = session.user.role?.toLowerCase()
    if (session.user.role !== "hr" && session.user.role !== "lead") return NextResponse.json({ error: "forbidden", role }, { status: 403 })
    
    const { searchParams } = new URL(req.url);
    const roleFilter = searchParams.get("role") || undefined
    const departmentId = searchParams.get("department_id")
      ? Number(searchParams.get("department_id"))
      : undefined
    const result = await UserController.listUsers(roleFilter, departmentId);

    return NextResponse.json({ data: result })
  } catch (err) {
    console.error('List users error:', err);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}





//เปลี่ยนรหัสผ่าน user
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

    const { user_id, old_password, new_password } = await req.json();
    const role = session.user.role?.toLowerCase()
    const currentUserId = session.user.id
    if (currentUserId !== Number(user_id) && role !== 'hr') {
      return { ok: false, status: 403, message: 'Forbidden: cannot change others password' };
    }
 
    const result = await UserController.changePassword(
      Number(user_id),
      old_password,
      new_password,
    );

    return NextResponse.json(result, { status: result.status });
  } catch (err) {
    console.error('Change password error:', err);
    return NextResponse.json(
      { ok: false, message: 'Server error' },
      { status: 500 }
    );
  }
}

