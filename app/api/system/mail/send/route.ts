import { NextResponse } from 'next/server'
import { sendMail } from '../../../../services/mailpit.service'

export async function POST(req: Request) {
  try {
    const { to, subject, text, html } = await req.json()
    await sendMail({ to, subject, text, html })
    return NextResponse.json({ ok: true, message: 'ส่งอีเมลสำเร็จ' })
  } catch (err: any) {
    console.error('Mail send error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
