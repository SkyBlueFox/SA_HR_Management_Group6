import type { RowDataPacket } from 'mysql2/promise';
import { conn } from '../lib/db';
import bcrypt from 'bcryptjs';

export type UserRow = RowDataPacket & {
  user_id: number;
  name: string;
  role: string;
  email: string;
  password: string;
};

// export async function findByEmail(email: string): Promise<UserRow | null> {
//   const [rows] = await conn.execute<UserRow[]>(
//     'SELECT user_id, name, role, email, password FROM users WHERE email=? LIMIT 1',
//     [email]
//   );
//   if (!Array.isArray(rows) || rows.length === 0) return null;
//   return rows[0];
// }

// export async function showUserEmployee(limit = 50, offset = 0) {
//   const [rows] = await conn.execute<any[]>(
//     `
//     SELECT
//       u.user_id, u.name AS user_name, u.email,
//       e.employee_id, e.position,
//       d.department_id, d.name AS department_name
//     FROM users u
//     LEFT JOIN employee   e ON e.user_id = u.user_id
//     LEFT JOIN department d ON d.department_id = e.department_id
//     WHERE u.role = 'employee'
//     ORDER BY u.user_id
//     LIMIT ? OFFSET ?
//     `,
//     [limit, offset]
//   );
//   return rows;
// }

export async function showUserEmployeeById(userId) {
  const [rows] = await conn.execute(`
    SELECT u.user_id, u.name AS user_name, u.email,
           e.employee_id, e.emp_number, e.position, e.phone,
           d.department_id, d.department_name
    FROM users u
    LEFT JOIN employee e ON e.user_id = u.user_id
    LEFT JOIN department d ON d.department_id = e.department_id
    WHERE u.role='employee' AND u.user_id = ?
    LIMIT 1
  `, [userId]);
  return rows[0] || null;
}


export async function showUserEmployee() {
  const [rows] = await conn.execute(`
    SELECT
      u.user_id,
      u.name AS user_name,
      u.email,
      e.employee_id,
      e.emp_number,
      e.position,
      e.phone,
      d.department_id,
      d.lead_name
    FROM users u
    LEFT JOIN employee e ON e.user_id = u.user_id
    LEFT JOIN department d ON e.department_id = d.department_id
    WHERE u.role = 'employee'
    ORDER BY u.user_id
  `);

  return rows;
}


export async function findByEmail(email: string) {
  const [rows] = await conn.execute<UserRow[]>(
    'SELECT * FROM users WHERE email=? LIMIT 1',
    [email]
  );
  return rows.length > 0 ? rows[0] : null;
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export type PublicUser = Pick<UserRow, 'user_id' | 'name' | 'role' | 'email'>;
export function toPublic(u: UserRow): PublicUser {
  const { user_id, name, role, email } = u;
  return { user_id, name, role, email };
}

export async function createUser(
  name: string,
  email: string,
  password: string,
  role: string
) {
  const hashed = await bcrypt.hash(password, 10);
  await conn.execute(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, hashed, role]
  );
}

export async function createUserHr(
  name: string,
  email: string,
  password: string
) {
  const hashed = await bcrypt.hash(password, 10);

  await conn.execute(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, "hr")',
    [name, email, hashed]
  );

  return { ok: true, role: 'hr', name, email };
}

export async function createUserEmployee(
  name: string,
  email: string,
  password: string
) {
  const hashed = await bcrypt.hash(password, 10);

  const [resUser]: any = await conn.execute(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, "employee")',
    [name, email, hashed]
  );
  const userId = resUser.insertId;

  // 2) ยังไม่รู้แผนก/ตำแหน่ง -> ใส่ NULL ไปก่อน
  await conn.execute(
    'INSERT INTO employee (user_id, emp_number, position, phone, department_id) VALUES (?, NULL, NULL, NULL, NULL)',
    [userId]
  );

  return { user_id: userId, name, email, role: 'employee' };
}








