'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import ProfileForm from '../../components/ProfileForm';


// export default function Page(){
//   const user = { name:'Somchai Rakdee', email:'somchai@company.com', department:'Engineering', manager:'Anan S.', role:'พนักงาน' };
//   return <ProfileForm user={user} />;
// }


export default function Page() {
  const { data: session, status } = useSession()
  const [user, setUser] = useState(null)

  useEffect(() => {
    if (status === 'loading') return 
    if (!session?.user?.id) return    

    const loadProfile = async () => {
      try {
        const res = await fetch(`/api/users/${session.user.id}`)
        if (!res.ok) throw new Error('โหลดโปรไฟล์ไม่สำเร็จ')
        const data = await res.json()
        setUser(data)
      } catch (err) {
        console.error('Load profile error:', err)
      }
    }

    loadProfile()
  }, [session, status])

  if (status === 'loading') return <p>กำลังตรวจสอบเซสชัน...</p>
  if (!session) return <p>กรุณาเข้าสู่ระบบ</p>
  if (!user) return <p>กำลังโหลดข้อมูล...</p>

  return <ProfileForm user={user} />
}