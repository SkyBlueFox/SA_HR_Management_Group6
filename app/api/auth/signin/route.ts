
import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs' 
import { conn } from '../../../lib/db' 

const SECRET = process.env.JWT_SECRET || 'dev_secret'
const EXPIRES_MIN = 60 

export async function POST(request: Request) {
  try {
    const { email, password, role } = await request.json()
    if (!email || !password || !role) {
      return NextResponse.json({ message: 'missing_fields' }, { status: 400 })
    }

    // เช็คด้วย SQL ตามที่กำหนด: email + role
    const [rows]: any = await conn.query(
      'SELECT user_id, email, password, role FROM users WHERE email = ? AND role = ? LIMIT 1',
      [email, role]
    )
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ message: 'invalid_credentials' }, { status: 401 })
    }

    const user = rows[0]
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) {
      return NextResponse.json({ message: 'invalid_credentials' }, { status: 401 })
    }

    const payload = { sub: user.user_id, email: user.email, role: user.role }
    const exp = Math.floor(Date.now() / 1000) + EXPIRES_MIN * 60
    const token = jwt.sign({ ...payload, exp }, SECRET)

    const res = NextResponse.json({ ok: true, exp })
    res.cookies.set('token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      expires: new Date(exp * 1000),
    })
    return res
  } catch (e: any) {
    return NextResponse.json({ message: 'server_error', error: e.message }, { status: 500 })
  }
}
