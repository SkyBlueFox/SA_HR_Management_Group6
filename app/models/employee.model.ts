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
      'SELECT * FROM Employee WHERE user_id = ?',
      [user_id]
    );
    return rows[0] || null;
  },

  async ensureEmpNumber(user_id: number, emp_number: string | null) {
    if (emp_number) return emp_number;

    const [[row]]: any = await conn.query(`
      SELECT CONCAT('EMP', LPAD(COALESCE(MAX(CAST(SUBSTRING(emp_number, 4) AS UNSIGNED)) + 1, 1), 3, '0')) AS nextNum 
      FROM Employee
    `);

    const newEmpNumber = row.nextNum;
    await conn.query('UPDATE Employee SET emp_number = ? WHERE user_id = ?', [newEmpNumber, user_id]);
    return newEmpNumber;
  },


  async updateEmployee(user_id: number, data: any) {
    const [result] = await conn.query<ResultSetHeader>(
      `UPDATE Employee 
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
