
import { NextResponse } from 'next/server';
import { conn } from '../../../lib/db';

export async function GET() {
  const [rows] = await conn.query('SELECT 1 AS ok');
  return NextResponse.json(rows);
}
