import { headers } from 'next/headers';
import ProfileForm from '../../../components/ProfileForm'; 

export default async function Page({ params }) {
  const h = headers();
  const cookie = h.get('cookie') || '';
  const role = parseRole(cookie);  // ดึงค่า role จาก cookie

  const base = 'http://localhost:3000';
  const url = `${base}/api/auth/users/emp/${params.id}`;

  const res = await fetch(url, {
    cache: 'no-store',
    headers: {
      cookie,                   // ส่ง cookie session
      'x-user-role': role || '', // ส่ง role ของผู้ล็อกอินไปใน header
    },
  });

  let user = {
    id: '-',
    name: '-',
    email: '-',
    department: '-',
    manager: '-',
    role: 'พนักงาน',
    phone: '-',
  };

  if (res.ok) {
    const json = await res.json();
    if (json.ok && json.data) {
      const r = json.data;
      user = {
        id: r.user_id,
        emp_code: r.emp_number,
        name: r.user_name,
        email: r.email,
        department: r.department_name || '-',
        manager: r.lead_name || '-',  
        role: 'พนักงาน',
        phone: r.phone || '-',
      };
    }
  }

  return <ProfileForm user={user} />;
}

// ===== helper function =====
function parseRole(cookieStr) {
  const match = cookieStr
    .split('; ')
    .find(row => row.startsWith('role='));
  return match ? match.split('=')[1] : '';
}
