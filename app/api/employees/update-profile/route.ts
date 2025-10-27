import { NextResponse } from 'next/server';
import { EmployeeController } from '../../../controllers/employee.controller';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const userId = Number(formData.get('user_id'));
    if (!userId)
      return NextResponse.json({ ok: false, status: 400, message: 'Missing user_id' });

    // แปลง field เป็น object
    const fields: Record<string, any> = {};
    for (const [key, value] of Array.from(formData.entries())) {
      if (key !== 'attachment' && value) fields[key] = value;
    }

    // แนบไฟล์ (ถ้ามี)
    const file = formData.get('attachment') as File | null;
    if (file && file.size > 0) fields.attachment = file;

    const cookie = req.headers.get('cookie') || '';
    const role = cookie
    .split(';')
    .map(c => c.trim())
    .find(c => c.startsWith('role='))
    ?.split('=')[1]
    ?.trim();


    const result = await EmployeeController.updateProfile(userId, fields, role);
    return NextResponse.json(result, { status: result.status ?? 200 });

  } catch (err) {
    console.error('Update profile error:', err);
    return NextResponse.json({ ok: false, status: 500, message: 'Server error' });
  }
}
