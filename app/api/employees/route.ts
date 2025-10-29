import { NextResponse } from 'next/server';
import { EmployeeController } from '../../controllers/employee.controller';
import { authOptions } from "../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"




//updateProfile พนักงานทุกคน
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

    const formData = await req.formData();
    const userId = Number(formData.get('user_id'));
    if (!userId)
      return NextResponse.json({ ok: false, status: 400, message: 'Missing user_id' });
    
    const role = session.user.role?.toLowerCase()
    if (role?.toLowerCase() !== 'hr' && role?.toLowerCase() !== 'lead')
      return { ok: false, status: 403, message: 'Forbidden' };

    // แปลง field เป็น object
    const fields: Record<string, any> = {};
    for (const [key, value] of Array.from(formData.entries())) {
      if (key !== 'attachment' && value) fields[key] = value;
    }

    // แนบไฟล์ (ถ้ามี)
    const file = formData.get('attachment') as File | null;
    if (file && file.size > 0) fields.attachment = file;

    const result = await EmployeeController.updateProfile(userId, fields, role);
    return NextResponse.json(result, { status: result.status ?? 200 });

  } catch (err) {
    console.error('Update profile error:', err);
    return NextResponse.json({ ok: false, status: 500, message: 'Server error' });
  }
}
