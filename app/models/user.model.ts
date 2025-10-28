import type { RowDataPacket } from 'mysql2/promise';
import type { ResultSetHeader } from 'mysql2/promise';
import { conn } from '../lib/db';
import bcrypt from 'bcryptjs';

export type UserRow = RowDataPacket & {
  user_id: number;
  name: string;
  role: string;
  email: string;
  password: string;
};

export type PublicUser = Pick<UserRow, 'user_id' | 'name' | 'role' | 'email'>;
export function toPublic(u: UserRow): PublicUser {
  const { user_id, name, role, email } = u;
  return { user_id, name, role, email };
}

export const UserModel = {
  async verifyPassword(plain: string, hash: string): Promise<boolean> { return bcrypt.compare(plain, hash); },

  async findByEmail(email: string) {
    const [rows] = await conn.execute<UserRow[]>('SELECT * FROM users WHERE email=? LIMIT 1', [email]);
    return rows.length > 0 ? rows[0] : null;
  },
   async findById(id: number) {
    const [rows]: any = await conn.query('SELECT * FROM users WHERE user_id = ?', [id]);
    return rows[0] || null;
  },

  async createUser(name: string, email: string, password: string, role: string) {
    const hashed = await bcrypt.hash(password, 10);
    const [resUser]: any = await conn.execute('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, hashed, role]);

    const userId = resUser.insertId;
    await conn.execute(
      'INSERT INTO employee (user_id, emp_number, position, phone, education, skills, start_date, department_id, attachment_id) VALUES (?, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL)', 
      [userId]);
    return { user_id: userId, name, email, role};
  },

  async listUsers(roleFilter?: string, departmentId?: number) {
    let sql = `
      SELECT
        u.user_id,
        u.name AS user_name,
        u.email,
        u.role,
        e.employee_id,
        e.emp_number,
        e.position,
        e.phone,
        e.status,
        d.department_id,
        d.department_name,
        ld.name AS lead_name
      FROM users u
      LEFT JOIN employee e ON e.user_id = u.user_id
      LEFT JOIN department d ON e.department_id = d.department_id
      LEFT JOIN users ld ON d.lead_id = ld.user_id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (roleFilter) {
      sql += ` AND u.role = ?`;
      params.push(roleFilter.toLowerCase());
    }
    if (departmentId) {
      sql += ` AND d.department_id = ?`;
      params.push(departmentId);
    }

    sql += ` ORDER BY u.user_id`;

    const [rows] = await conn.query<RowDataPacket[]>(sql, params);
    return rows;
  },




  async getUserWithDetails(userId) {
    const [rows] = await conn.query<RowDataPacket[]>(
      `
      SELECT 
        u.user_id,
        u.name AS name,
        u.email,
        u.role,
        e.emp_number,
        e.position,
        e.phone,
        e.education,
        e.skills,
        e.start_date,
        d.department_id,
        d.department_name,
        ld.name AS lead_name
      FROM users u
      LEFT JOIN employee e ON u.user_id = e.user_id
      LEFT JOIN department d ON e.department_id = d.department_id
      LEFT JOIN users ld ON d.lead_id = ld.user_id
      WHERE u.user_id = ?
      `,
      [userId]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async isLeadOf(targetUserId: number, leadUserId: number): Promise<boolean> {
     const [rows] = await conn.query<RowDataPacket[]>(
      // `SELECT e.employee_id 
      // FROM employee e
      // JOIN department d ON e.department_id = d.department_id
      // WHERE e.user_id = ? AND d.lead_id = ?`,

       `SELECT u.user_id
        FROM users u
        JOIN department d ON d.lead_id = ?
        WHERE u.user_id = ?`,
      [targetUserId, leadUserId]
    );
    return rows.length > 0;
  },

   async updatePassword(id: number, hash: string) {
    const [res] = await conn.query<ResultSetHeader>(
      'UPDATE users SET password = ? WHERE user_id = ?',
      [hash, id]
    );
    return res.affectedRows > 0;
  },



};









