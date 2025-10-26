import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { EmployeeModel } from '../models/employee.model';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const user_id = Number(formData.get('user_id'));
    const education = formData.get('education') || null;
    const skills = formData.get('skills') || null;
    const start_date = formData.get('start_date') || null;
    const position = formData.get('position') || null;
    const phone = formData.get('phone') || null;
    const file = formData.get('attachment');
    const department_id = formData.get('department_id') || null

    let attachment_id: number | null = null;

    if (file) {
      const uploadDir = path.join(process.cwd(), 'storage', 'attachments');
      await fs.mkdir(uploadDir, { recursive: true });

      const fileName = Date.now() + '-' + file.name;
      const filePath = path.join(uploadDir, fileName);

      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(filePath, buffer);

      attachment_id = await EmployeeModel.insertAttachment(
        file.name,
        `/storage/attachments/${fileName}`, 
        file.type,
        user_id
      );
    }

    // ===== อัปเดตข้อมูลโปรไฟล์ =====
    await EmployeeModel.updateProfile(user_id, {
      education,
      skills,
      start_date,
      attachment_id,
      position,
      phone,
      department_id,
    });

    // ===== Log การแก้ไข =====
    await EmployeeModel.logUpdate(user_id);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Employee update error:', err);
    return NextResponse.json(
      { ok: false, error: 'เกิดข้อผิดพลาดในฝั่งเซิร์ฟเวอร์' },
      { status: 500 }
    );
  }
}