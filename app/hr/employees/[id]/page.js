import { headers } from 'next/headers';
import ProfileForm from '../../../components/ProfileForm'; 

export default async function Page({ params }) {
  const h = headers();
  const cookie = h.get('cookie') || '';

  const base = 'http://localhost:3000';
  const url = `${base}/api/users/${params.id}`;

  const res = await fetch(url, {
    cache: 'no-store',
    headers: { cookie },
  });

  const user = res.ok ? await res.json() : null;

  if (!user) {
    return <p>ไม่พบข้อมูลผู้ใช้</p>;
  }

  return <ProfileForm user={user} />;
}
