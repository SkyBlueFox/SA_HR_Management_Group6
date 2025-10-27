'use client'
import { useEffect, useState } from 'react';
import ProfileForm from '../../components/ProfileForm';

// export default function Page(){
//   const user = { name:'Somchai Rakdee', email:'somchai@company.com', department:'Engineering', manager:'Anan S.', role:'พนักงาน' };
//   return <ProfileForm user={user} />;
// }


export default function Page() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const userId = document.cookie
        .split('; ')
        .find(row => row.startsWith('user_id='))
        ?.split('=')[1] 
        ?.trim();


        if (!userId) {
          setUser(null);
          setLoading(false);
          return;
        }

        const res = await fetch(`/api/users/${userId}`, { credentials: 'include' });
        if (!res.ok) throw new Error('ไม่สามารถโหลดโปรไฟล์ได้');

        const data = await res.json();
        setUser(data || null);
      } catch (err) {
        console.error('Load profile error:', err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (!user) return <p>ไม่พบข้อมูลผู้ใช้</p>;

  return <ProfileForm user={user} />;
}