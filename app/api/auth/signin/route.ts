import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { conn } from '../../../lib/db';
import type { RowDataPacket } from 'mysql2/promise';

type UserRow = RowDataPacket & {
  user_id: number;
  name: string;
  role: string;
  password: string;
};

export async function POST(req){
  const { email, password } = await req.json();
  const [rows] = await conn.execute<UserRow[]>(
    'SELECT user_id, name, role, password FROM users WHERE email=? LIMIT 1',
    [email]
  );

  if (!Array.isArray(rows) || rows.length === 0) {
    return NextResponse.json({ ok:false, message:'ไม่พบผู้ใช้' }, { status:401 });
  }

  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return NextResponse.json({ ok:false, message:'รหัสผ่านไม่ถูกต้อง' }, { status:401 });
  }

  const token = crypto.randomUUID();
  const maxAge = 60 * 60 * 3; // 3 ชม.
  //const maxAge = 60;
  const expMs  = Date.now() + maxAge * 1000;

  const res = NextResponse.json({ ok:true, role:user.role, name:user.name });
  res.cookies.set('session_token', token, { httpOnly:true, sameSite:'lax', path:'/', maxAge });
  res.cookies.set('session_exp', String(expMs), { httpOnly:false, sameSite:'lax', path:'/', maxAge });
  return res;
}
