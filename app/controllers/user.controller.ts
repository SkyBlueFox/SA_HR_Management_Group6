import crypto from 'node:crypto';
import { findByEmail, createUser, verifyPassword, toPublic, type PublicUser } from '../models/user.model';

type LoginOK = { ok: true; user: PublicUser; token: string; expMs: number; maxAge: number };
type LoginFail = { ok: false; status: number; message: string };
export type LoginResult = LoginOK | LoginFail;

export async function loginController(email: string, password: string): Promise<LoginResult> {
  const user = await findByEmail(email);
  if (!user) return { ok: false, status: 401, message: 'ไม่พบผู้ใช้' };

  const ok = await verifyPassword(password, user.password);
  if (!ok) return { ok: false, status: 401, message: 'รหัสผ่านไม่ถูกต้อง' };

  const token = crypto.randomUUID();
  const maxAge = 60 * 60 * 3; // 3 ชม.
  const expMs = Date.now() + maxAge * 1000;

  return { ok: true, user: toPublic(user), token, expMs, maxAge };
}

export async function registerController(name: string, email: string, password: string, role: string) {
  if (!name || !email || !password || !role) {
    return { ok: false, status: 400, message: 'Missing fields' };
  }

  const exists = await findByEmail(email);
  if (exists) {
    return { ok: false, status: 400, message: 'Email already registered' };
  }

  await createUser(name, email, password, role);
  return { ok: true, status: 201, message: 'User registered successfully' };
}
