'use client'
import { useEffect, useState } from 'react';
import ProfileForm from '../../components/ProfileForm';

// export default function Page(){
//   const user = {
//     id:'EMP210', name:'Somchai Rakdee', email:'somchai@company.com',
//     department:'Sales', manager:'VP Sales', role:'หัวหน้า', phone:'02-000-0000'
//   };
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