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
  async getEmployeeByUserId(user_id: number) {
    const [rows]: any = await conn.query(
      'SELECT * FROM employee WHERE user_id = ?',
      [user_id]
    );
    return rows[0] || null;
  },

  async ensureEmpNumber(user_id: number, emp_number: string | null) {
    if (emp_number) return emp_number;

    const [rows]: any = await conn.query('SELECT MAX(employee_id) AS lastId FROM employee');
    const next = (rows[0].lastId || 0) + 1;
    const newEmpNumber = `EMP${String(next).padStart(3, '0')}`;
    await conn.query('UPDATE employee SET emp_number = ? WHERE user_id = ?', [newEmpNumber, user_id]);
    return newEmpNumber;
  },

  async updateEmployee(user_id: number, data: any) {
    const [result] = await conn.query<ResultSetHeader>(
      `UPDATE employee 
      SET position = ?, phone = ?, education = ?, skills = ?, start_date = ?, 
          department_id = ?, attachment_id = ?, status = 'active'
      WHERE user_id = ?`,
      [
        data.position,
        data.phone,
        data.education,
        data.skills,
        data.start_date,
        data.department_id,
        data.attachment_id,
        user_id
      ]
    );
    //console.log('[Model] Rows affected:', result.affectedRows);
    return result;
  },

  async upsertAttachment(
    existingId: number | null,
    meta: any
  ): Promise<number> {
    if (existingId) {
      await conn.query(
        `UPDATE Attachment SET meta = ?, updated_at = NOW() WHERE attachment_id = ?`,
        [JSON.stringify(meta), existingId]
      );
      return existingId;
    } else {
      const [res] = await conn.query<ResultSetHeader>(
        `INSERT INTO Attachment (meta) VALUES (?)`,
        [JSON.stringify(meta)]
      );
      return res.insertId;
    }
  },



  async logUpdate(user_id: number) {
    await conn.query(
      `INSERT INTO AuditLog (entity, action, actor, updated_id)
       VALUES ('employee', 'update', 'HR', ?)`,
      [user_id]
    );
  },
};


//   async findByUserId(user_id: number): Promise<EmployeeRow | null> {
//     const [rows] = await conn.query<EmployeeRow[]>(
//       'SELECT * FROM employee WHERE user_id = ?',
//       [user_id]
//     );
//     return rows[0] || null;
//   },

//  async updateProfile(
//     user_id: number,
//     data: { position?: string; phone?: string; education?: string; skills?: string; start_date?: string; attachment_id?: number; department_id?: number | null }
//     ): Promise<ResultSetHeader> {
//     const { position, phone, education, skills, start_date, attachment_id, department_id } = data;

//     // ตรวจว่ามีพนักงานอยู่จริงไหม + ดึงค่าเดิมมาใช้
//     const [check]: any = await conn.query(
//         'SELECT emp_number, attachment_id, position, phone, start_date, education, skills FROM employee WHERE user_id = ?',
//         [user_id]
//     );

//     if (!check.length) throw new Error('Employee not found');
//     let emp_number = check[0].emp_number || null;
//     let currentAttachment = check[0].attachment_id || null;
//     let currentposition = check[0].position || null;
//     let currentPhone = check[0].phone || null;
//     let currentDate = check[0].start_date || null;
//     let currentEducation = check[0].education || null;
//     let currentSkills = check[0].skills || null;
//     let currentDept = check[0].department_id || null;


//     // ถ้ายังไม่มี emp_number → สร้างใหม่
//     if (!emp_number) {
//         const [rows]: any = await conn.query('SELECT MAX(employee_id) AS lastId FROM employee');
//         const next = (rows[0].lastId || 0) + 1;
//         emp_number = `EMP${String(next).padStart(3, '0')}`;
//         await conn.query('UPDATE employee SET emp_number = ? WHERE user_id = ?', [emp_number, user_id]);
//     }

//     // ใช้ attachment เดิมถ้าไม่มีไฟล์ใหม่
//     const useAttachment = attachment_id || currentAttachment;
//     const usePosition = position || currentposition;
//     const usePhone = phone || currentPhone;
//     const useDate = start_date || currentDate;
//     const useEdu = education || currentEducation;
//     const useSki = skills || currentSkills;
//     const useDept = department_id || currentDept;

//     // อัปเดตข้อมูล
//     const [result] = await conn.query<ResultSetHeader>(
//         `UPDATE employee 
//         SET position = ?,
//             phone = ?,
//             education = ?, 
//             skills = ?, 
//             start_date = ?, 
//             attachment_id = COALESCE(?, attachment_id), 
//             department_id = COALESCE(?, department_id),
//             status = 'active'
//         WHERE user_id = ?`,
//         [usePosition|| null, usePhone || null, useEdu || null, useSki || null, useDate || null, useAttachment, useDept, user_id]
//     );

//     return result;
//     },



//   async insertAttachment(
//     file_name: string,
//     file_path: string,
//     file_type: string,
//     uploader_id: number
//   ): Promise<number> {
//     const [result] = await conn.query<ResultSetHeader>(
//       `INSERT INTO Attachment (file_name, file_path, file_type, uploader_id)
//        VALUES (?, ?, ?, ?)`,
//       [file_name, file_path, file_type, uploader_id]
//     );
//     return result.insertId;
//   },

//   async logUpdate(user_id: number): Promise<void> {
//     await conn.query(
//       `INSERT INTO AuditLog (entity, action, actor, updated_id)
//        VALUES ('employee', 'update', 'HR', ?)`,
//       [user_id]
//     );
//   },