import crypto from 'node:crypto';
import { findByEmail, createUser, createUserEmployee,  verifyPassword, toPublic, type PublicUser,createUserLead, createUserHr, showUserEmployee, showUserEmployeeById, showUserLead } from '../models/user.model';
import { NextResponse } from 'next/server';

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

export async function registerEmployeeController(
  name: string,
  email: string,
  password: string
) {
  if (!name || !email || !password) {
    return { ok: false, status: 400, message: 'Missing fields' };
  }

  const exists = await findByEmail(email);
  if (exists) {
    return { ok: false, status: 400, message: 'Email already registered' };
  }

  await createUserEmployee(name, email, password);

  return { ok: true, status: 201, message: 'Employee registered successfully' };
}


export async function registerHRController(
  name: string,
  email: string,
  password: string
) {
  if (!name || !email || !password) {
    return { ok: false, status: 400, message: 'Missing fields' };
  }

  const exists = await findByEmail(email);
  if (exists) {
    return { ok: false, status: 400, message: 'Email already registered' };
  }

  await createUserHr(name, email, password);

  return { ok: true, status: 201, message: 'createUserHr registered successfully' };
}

export async function registerLeadController(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password } = body;
    if (!name || !email || !password) {
      return NextResponse.json({ ok: false, message: 'Missing fields' }, { status: 400 });
    }

    const user = await createUserLead(name, email, password);
    return NextResponse.json({ ok: true, data: user });
  } catch (err: any) {
    if (err.message === 'DUPLICATE_EMAIL') {
      return NextResponse.json({ ok: false, message: 'Email already exists' }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 });
  }
}


export async function getAllLead() {
  try {
    const data = await showUserLead();
    return { ok: true, status: 200, data };
  } catch (err: any) {
    return { ok: false, status: 500, message: err.message };
  }
}

export async function getAllEmployees() {
  try {
    const data = await showUserEmployee();
    return { ok: true, status: 200, data };
  } catch (err: any) {
    return { ok: false, status: 500, message: err.message };
  }
}

export async function getEmployeeById(userId: number) {
  try {
    const data = await showUserEmployeeById(userId);
    if (!data) return { ok: false, status: 404, message: 'Not found' };
    return { ok: true, status: 200, data };
  } catch (err: any) {
    return { ok: false, status: 500, message: err.message };
  }
}