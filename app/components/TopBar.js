
// export default function TopBar(){
//   return (
//     <div className="topbar">
//       <div style={{width:260}} className="brand">HR Eval</div>
//       <h3 className="title">EMP001 Somchai Rakdee • HR Department</h3>
//       <div style={{display:'flex',gap:8,alignItems:'center'}}>
//         <input className="search" placeholder="Search..." aria-label="Search"/>
//         <div className="icon" aria-label="Notifications">🔔</div>
//         <form action="/api/auth/logout" method="post"><button className="btn" type="submit">Logout</button></form>
//       </div>
//     </div>
//   );
// }


'use client';
import { useSession, signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'


export default function TopBar() {

  const { data: session, status } = useSession()
  const [empCode, setEmpCode] = useState('')

  const user = session?.user

  useEffect(() => {
    if (status !== 'authenticated') return
    const userId = session?.user?.id
    if (!userId) return

    async function load() {
      const res = await fetch(`/api/users/${userId}`)
      const data = await res.json()
      setEmpCode(data.emp_number)
    }
    load()
  }, [session, status])

  const roleName = { lead: 'หัวหน้า', employee: 'พนักงาน', hr: 'ฝ่ายบุคคล' }

  return (
    <div className="topbar">
      <div style={{ width: 260 }} className="brand">HR Eval</div>

      <h3 className="title">
        {user ? `${empCode} - ${user.name} • ${roleName[user?.role] || '-'}` : ''}
      </h3>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input className="search" placeholder="Search..." aria-label="Search" />
        <div className="icon" aria-label="Notifications">🔔</div>
        {user && (
          <button
            className="btn"
            type="button"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            Logout
          </button>
        )}
      </div>
    </div>
  );
}


