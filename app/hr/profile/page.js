'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import ProfileForm from '../../components/ProfileForm';

// import { getAllUsers } from '../../lib/users';
// import { getUserContext } from '../../lib/auth';



// export default function Page(){
//   const { employeeId } = getUserContext();
//   const me = getAllUsers().find(u => u.id === employeeId) || {
//     id: employeeId, name:'-', email:'-', department:'-', manager:'-', role:'พนักงาน'
//   };
//   return <ProfileForm user={{ ...me, role:'พนักงาน' }} />;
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

