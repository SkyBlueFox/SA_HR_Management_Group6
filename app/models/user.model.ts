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
