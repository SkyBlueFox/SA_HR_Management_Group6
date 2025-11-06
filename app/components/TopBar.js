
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



'use client'
import { useSession, signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'
import { getNotifications } from '../services/notification.service'
import { getUser } from '../services/user.service'

export default function TopBar() {
  const { data: session, status } = useSession()
  const [empCode, setEmpCode] = useState('')
  const [count, setCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [list, setList] = useState([])

  const user = session?.user

  useEffect(() => {
    if (status !== 'authenticated') return
    const userId = session?.user?.id
    if (!userId) return

    async function load() {
      try {
        const userData = await getUser(userId, { include: 'department,employee,user' })
      if (userData?.emp_number) setEmpCode(userData.emp_number)

        const notiData = await getNotifications()
        setList(notiData)
        setCount(notiData.filter(n => n.status === 'pending').length)
      } catch (err) {
        console.error('load data failed', err)
      }
    }

    load()
  }, [session, status])

  async function markAsRead(notify_id) {
    try {
      await markNotificationAsSent(notify_id)
      setList(prev => prev.filter(n => n.notify_id !== notify_id))
      setCount(prev => Math.max(prev - 1, 0))
    } catch (err) {
      console.error('mark read failed', err)
    }
  }

  function messageOf(n) {
  switch (n.event) {
    case 'mini_review_start': 
      return 'เปิดรอบ Mini-Review แล้ว'
    case 'mini_review_reminder': 
      return 'ถึงเวลาทำ Mini-Review แล้ว'
    case 'round_start': 
      return 'เริ่มรอบประเมินใหม่แล้ว'
    case 'round_closed': 
      return 'รอบประเมินสิ้นสุดแล้ว'
    case 'sent_report': 
      return 'HR ส่งรายงานแล้ว'
    default: 
      return n.event || 'เหตุการณ์ระบบ'
  }
}


  const roleName = { lead: 'หัวหน้า', employee: 'พนักงาน', hr: 'ฝ่ายบุคคล' }

  return (
    <div className="topbar">
      <div style={{ width: 260 }} className="brand">HR Eval</div>

      <h3 className="title">
        {user ? `${empCode} - ${user.name} • ${roleName[user?.role] || '-'}` : ''}
      </h3>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <div
          className="icon"
          style={{ position: 'relative', cursor: 'pointer' }}
          onClick={() => setOpen(o => !o)}
        >
          🔔
          {count > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -4,
                right: -4,
                background: 'red',
                color: 'white',
                borderRadius: '50%',
                fontSize: 12,
                width: 18,
                height: 18,
                textAlign: 'center',
                lineHeight: '18px'
              }}
            >
              {count}
            </span>
          )}
          {open && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 28,
                background: 'white',
                border: '1px solid #ccc',
                borderRadius: 8,
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                width: 280,
                maxHeight: 300,
                overflowY: 'auto',
                zIndex: 10,
                padding: 8
              }}
            >
              <strong style={{ color: '#0f2f75', fontSize: 14 }}>การแจ้งเตือน</strong>
              {list.length === 0 && <div style={{ color: '#0f2f75', padding: 8 }}>ไม่มีรายการ</div>}
              {list.map((n, i) => (
                <div
                  key={n.notify_id ?? i}
                  style={{
                    padding: '6px 8px',
                    borderBottom: '1px solid #eee',
                    fontSize: 13
                  }}
                >
                  <div style={{ color: '#0f2f75', fontWeight: 500 }}>
                    {messageOf(n)}
                  </div>
                  <small style={{ color: '#666' }}>{n.status}</small>
                  {n.status === 'pending' && (
                    <button
                      onClick={() => markAsRead(n.notify_id)}
                      style={{
                        marginLeft: 8,
                        background: 'transparent',
                        color: '#0f2f75',
                        border: 'none',
                        fontSize: 12,
                        cursor: 'pointer'
                      }}
                    >
                      ✓ อ่านแล้ว
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {user && (
          <button className="btn" onClick={() => signOut({ callbackUrl: '/login' })}>
            Logout
          </button>
        )}
      </div>
    </div>
  )
}