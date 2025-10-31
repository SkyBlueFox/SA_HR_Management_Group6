'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

// export default function Page(){
//   const [q,setQ]=useState('');
//   const data=[['EMP001','Somchai','HR','-'],['EMP210','Pim','Sales','VP Sales']];
//   const list=data.filter(r=>r.join(' ').toLowerCase().includes(q.toLowerCase()));



//   return (
//     <div>
//       <h2 style={{color:'#0f2f75'}}>Employees</h2>
//       <div className="toolbar">
//         <input className="input-sm" placeholder="ค้นหา ชื่อ/รหัส/แผนก" value={q} onChange={e=>setQ(e.target.value)} />
//         <a className="btn-ghost" href="#">เพิ่ม/แก้ไข</a>
//         <a className="btn-ghost" href="#">ตรวจความพร้อม (Ready Check)</a>
//       </div>
//       <div className="table-card">
//         <div className="pill" style={{gridTemplateColumns:'1fr 2fr 1fr 1fr 120px'}}>
//           <strong>รหัส</strong><strong>ชื่อ</strong><strong>แผนก</strong><strong>หัวหน้า</strong><span/>
//         </div>
//         {list.map((r,i)=>(
//           <div key={i} className="pill" style={{gridTemplateColumns:'1fr 2fr 1fr 1fr 120px'}}>
//             <div>{r[0]}</div><div>{r[1]}</div><div>{r[2]}</div><div>{r[3]}</div>
//             <div><a className="btn" href="#">โปรไฟล์</a></div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }


export default function EmployeesPage() {
  const [q, setQ] = useState('');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const router = useRouter()
  const { data: session, status } = useSession()

  // useEffect(() => {
  //   const loadEmployeeData = async () => {
  //     try {
  //       const role = session.user.role
  //       if (!role || role.toLowerCase() !== 'hr') {
  //         setUnauth(true);
  //         return;
  //       }
  //       const res = await fetch(`/api/users?role=employee`)
  //       if (!res.ok) {
  //         setUnauth(true);
  //         return;
  //       }
  //       const { data } = await res.json()
  //       setData(Array.isArray(data) ? data : [])
   
  //     } catch (err) {
  //       console.error('Employees fetch error:', err);
  //       setData([]);
  //     } finally {
  //       setLoading(false);
  //     }
  //   }
  //   loadEmployeeData()
  // }, [session, status]);


   useEffect(() => {
    const loadEmployeeData = async () => {
      try {
        const role = session?.user?.role;
        if (!role || role.toLowerCase() !== 'hr') {
          setUnauth(true);
          return;
        }

        const res = await fetch(`/api/users?role=employee`);
        if (!res.ok) {
          setUnauth(true);
          return;
        }

        const { data } = await res.json();
        const activeOnly = Array.isArray(data)
        ? data.filter(emp => {
            const s = emp.status?.toLowerCase()
            return s === 'active' || s === 'pending'
          })
        : []


        setData(activeOnly);
      } catch (err) {
        console.error('Employees fetch error:', err);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    if (status === 'authenticated') loadEmployeeData();
  }, [session, status]);

  async function handleReadyCheck(e) {
    e.preventDefault()
    if (!data.length) return alert('ยังไม่มีข้อมูลพนักงาน')

    const allActive = data.every(u => u.role === 'employee' && u.status === 'active')
    if (allActive) alert('มีความพร้อม')
    else {
      const r = data.find(u => u.status !== 'active') // หาคนแรกที่ยังไม่พร้อม แล้วไปหน้าแก้ไขโปรไฟล์
      if (r) router.push(`/hr/employees/${r.user_id}`)
    }
  }

  const filtered = data.filter(u => {
  const t = q.toLowerCase()
    return (
      u.user_name?.toLowerCase().includes(t) ||
      u.emp_number?.toLowerCase().includes(t) ||
      u.department_name?.toLowerCase().includes(t)
    )
  })

  if (unauth) return <p>กรุณาเข้าสู่ระบบ</p>;
  if (loading) return <p>Loading...</p>;
  if (status === 'loading') return 
  if (!session?.user?.id) return    

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Employees</h2>
      <div className="toolbar">
        <input className="input-sm" placeholder="ค้นหา ชื่อ/รหัส/แผนก" value={q} onChange={e => setQ(e.target.value)} />
        <a className="btn-ghost" href="/hr/employees/Add/">เพิ่ม/แก้ไข</a>
        <a className="btn-ghost" href="#" onClick={handleReadyCheck}>ตรวจความพร้อม (Ready Check)</a>
      </div>

      <div className="table-card">
        <div className="pill" style={{ gridTemplateColumns: '1fr 2fr 1fr 1fr 120px' }}>
          <strong>รหัส</strong><strong>ชื่อ</strong><strong>แผนก</strong><strong>หัวหน้า</strong><span />
        </div>

        {filtered.length === 0 && <div className="pill"><em>ไม่พบข้อมูล</em></div>}

        {filtered.map((r, i) => (
          <div
            key={r.user_id ?? i}
            className="pill"
            style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 120px' }}
          >
            <div>{r.emp_number || '-'}</div>
            <div>{r.user_name}</div>
            <div>{r.department_name || '-'}</div>
            <div>{r.lead_name || '-'}</div>
            <div><a className="btn" href={`/hr/employees/${r.user_id}`}>โปรไฟล์</a></div>
          </div>
        ))}

      </div>
    </div>
  );
}
