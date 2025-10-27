import path from 'path';
import fs from 'fs/promises';
import { EmployeeModel } from '../models/employee.model';



export const EmployeeController = {

  async updateProfile(user_id: number, fields: any, currentRole?: string) {
    if (currentRole?.toLowerCase() !== 'hr' && currentRole?.toLowerCase() !== 'lead')
      return { ok: false, status: 403, message: 'Forbidden' };

    const emp = await EmployeeModel.getEmployeeByUserId(user_id);
    if (!emp)
      return { ok: false, status: 404, message: 'ไม่พบข้อมูลพนักงาน' };

    const emp_number = await EmployeeModel.ensureEmpNumber(user_id, emp.emp_number); // user_id ของพนักงานที่ถูกแก้

    let attachment_id = emp.attachment_id;
    const file = fields.attachment;

    if (file) {
      const uploadDir = path.join(process.cwd(), 'storage', 'attachments');
      await fs.mkdir(uploadDir, { recursive: true });

      const fileName = `${Date.now()}-${file.name}`;
      const filePath = path.join(uploadDir, fileName);

      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(filePath, buffer);

      const meta = {
        file_name: file.name,
        file_path: `/storage/attachments/${fileName}`,
        file_type: file.type,
        size: file.size,
        related_entity: 'employee',
        related_id: user_id,
        uploaded_by: currentRole,
      };

      attachment_id = await EmployeeModel.upsertAttachment(emp.attachment_id, meta);
    }

    const data = {
      position: fields.position || emp.position,
      phone: fields.phone || emp.phone,
      education: fields.education || emp.education,
      skills: fields.skills || emp.skills,
      start_date: fields.start_date || emp.start_date,
      department_id: fields.department_id || emp.department_id,
      attachment_id,
    };

    await EmployeeModel.updateEmployee(user_id, data);
    await EmployeeModel.logUpdate(user_id);

    return {
      ok: true,
      status: 200,
      message: 'อัปเดตข้อมูลพนักงานสำเร็จ',
      emp_number,
    };
  },

  
};

