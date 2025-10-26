import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { conn } from '../lib/db';

export type EmployeeRow = RowDataPacket & {
  employee_id: number;
  user_id: number;
  emp_number: string | null;
  position: string | null;
  phone: string | null;
  education: string | null;
  skills: string | null;
  start_date: string | null;
  status: 'pending' | 'active' | 'inactive';
  department_id: number | null;
  attachment_id: number | null;
};

export const EmployeeModel = {
  async findByUserId(user_id: number): Promise<EmployeeRow | null> {
    const [rows] = await conn.query<EmployeeRow[]>(
      'SELECT * FROM employee WHERE user_id = ?',
      [user_id]
    );
    return rows[0] || null;
  },

 async updateProfile(
    user_id: number,
    data: { education?: string; skills?: string; start_date?: string; attachment_id?: number | null }
    ): Promise<ResultSetHeader> {
    const { education, skills, start_date, attachment_id } = data;

    // ตรวจว่ามีพนักงานอยู่จริงไหม + ดึงค่าเดิมมาใช้
    const [check]: any = await conn.query(
        'SELECT emp_number, attachment_id FROM employee WHERE user_id = ?',
        [user_id]
    );

    if (!check.length) throw new Error('Employee not found');
    let emp_number = check[0].emp_number || null;
    let currentAttachment = check[0].attachment_id || null;

    // ถ้ายังไม่มี emp_number → สร้างใหม่
    if (!emp_number) {
        const [rows]: any = await conn.query('SELECT MAX(employee_id) AS lastId FROM employee');
        const next = (rows[0].lastId || 0) + 1;
        emp_number = `EMP${String(next).padStart(3, '0')}`;
        await conn.query('UPDATE employee SET emp_number = ? WHERE user_id = ?', [emp_number, user_id]);
    }

    // ใช้ attachment เดิมถ้าไม่มีไฟล์ใหม่
    const useAttachment = attachment_id || currentAttachment;

    // อัปเดตข้อมูล
    const [result] = await conn.query<ResultSetHeader>(
        `UPDATE employee 
        SET education = ?, 
            skills = ?, 
            start_date = ?, 
            attachment_id = ?, 
            status = 'active'
        WHERE user_id = ?`,
        [education || null, skills || null, start_date || null, useAttachment, user_id]
    );

    return result;
    },



  async insertAttachment(
    file_name: string,
    file_path: string,
    file_type: string,
    uploader_id: number
  ): Promise<number> {
    const [result] = await conn.query<ResultSetHeader>(
      `INSERT INTO Attachment (file_name, file_path, file_type, uploader_id)
       VALUES (?, ?, ?, ?)`,
      [file_name, file_path, file_type, uploader_id]
    );
    return result.insertId;
  },

  async logUpdate(user_id: number): Promise<void> {
    await conn.query(
      `INSERT INTO AuditLog (entity, action, actor, updated_id)
       VALUES ('employee', 'update', 'HR', ?)`,
      [user_id]
    );
  },
};
