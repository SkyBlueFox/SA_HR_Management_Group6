import { conn } from '../../../lib/db'
import bcrypt from 'bcrypt'

export async function POST(request) {
  try {
    const { name, email, password, role } = await request.json()

    // ตรวจสอบข้อมูล
    if (!name || !email || !password || !role) {
      return Response.json({ message: 'Missing fields' }, { status: 400 })
    }

    // เช็กอีเมลซ้ำ
    const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [email])
    if (rows.length > 0) {
      return Response.json({ message: 'Email already registered' }, { status: 400 })
    }

    // เข้ารหัสรหัสผ่าน
    const hashedPassword = await bcrypt.hash(password, 10)
    

    // บันทึกข้อมูล
    const userData = { name, email, password: hashedPassword, role }
    await conn.query('INSERT INTO users SET ?', userData)

    return Response.json({ message: 'User registered successfully' }, { status: 201 })
  } catch (error) {
    console.error(error)
    return Response.json({ message: 'Insert failed', error: error.message }, { status: 500 })
  }
}
