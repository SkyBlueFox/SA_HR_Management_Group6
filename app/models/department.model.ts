import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { conn } from '../lib/db';


export type DepartmentRow = RowDataPacket & {
  department_id: number;
  department_name: string;
  lead_name: string | null;
};

export type PublicDepartment = Pick<
  DepartmentRow,
  'department_id' | 'department_name' | 'lead_name'
>;

export function toPublic(d: DepartmentRow): PublicDepartment {
  const { department_id, department_name, lead_name } = d;
  return { department_id, department_name, lead_name };
}

export const DepartmentModel = {
  async createDepartment(department_name: string, lead_id?: number | null) {
    let lead_name: string | null = null;
    if (lead_id) {
      const [lead]: any = await conn.query('SELECT name FROM users WHERE user_id = ?', [lead_id]);
      if (lead.length) lead_name = lead[0].name;
    }

    const [res]: any = await conn.execute(
      'INSERT INTO department (department_name, lead_name, lead_id) VALUES (?, ?, ?)',
      [department_name, lead_name, lead_id || null]
    );

    return { department_id: res.insertId, department_name, lead_name, lead_id };
  },

  async listDepartments() {
    const [rows]: any = await conn.query(`
      SELECT department_id, department_name
      FROM department
      ORDER BY department_id
    `);
    return rows;
  },
};