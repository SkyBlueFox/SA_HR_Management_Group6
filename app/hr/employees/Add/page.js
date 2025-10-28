'use client'
import UserEditPanel from '../../../components/UserEditPanel'
import { useSession } from 'next-auth/react'

export default function Page() {
  const { data: session, status } = useSession()

  if (status === 'loading') return <p>กำลังตรวจสอบ session...</p>
  if (!session?.user?.id) return <p>กรุณาเข้าสู่ระบบ</p>

  return (
    <main style={{ padding: 20 }}>
      <h2>จัดการบัญชี</h2>
      <UserEditPanel session={session} />
    </main>
  )
}
