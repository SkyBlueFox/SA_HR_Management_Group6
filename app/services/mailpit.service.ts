import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'localhost',
  port: Number(process.env.MAIL_PORT) || 1025,
  secure: false,
})

export async function sendMail({ to, subject, text, html }: {
  to: string; subject: string; text?: string; html?: string
}) {
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || 'HR System <no-reply@localhost>',
    to,
    subject,
    text,
    html,
  })
  console.log('📨 Mail sent:', info.messageId)
  return info
}
