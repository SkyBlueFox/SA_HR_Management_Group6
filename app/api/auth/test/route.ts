import { NextResponse } from 'next/server'
import { getConnection } from '../../../lib/db'

export async function GET() {
  const conn = await getConnection()
  try {
    const [rows] = await conn.query('SELECT 1 AS ok')
    return NextResponse.json({ ok: true, data: rows })
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
  } finally {
    conn.release()
  }
}
