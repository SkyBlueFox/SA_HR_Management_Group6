'use client';
import { useState, useEffect } from 'react';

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

  useEffect(() => {
  (async () => {
    try {
     
      const role = document.cookie
        .split('; ')
        .find(row => row.startsWith('role='))
        ?.split('=')[1];

  
      if (role !== 'hr') {
        setUnauth(true);
        setLoading(false);
        return;
      }

      const res = await fetch('/api/auth/users/emp/list', {
        credentials: 'include',
      });

      if (res.status === 401) {
        setUnauth(true);
        setLoading(false);
        return;
      }

      const json = await res.json();
      const rows =
        json && json.ok && json.data && Array.isArray(json.data.data)
          ? json.data.data
          : [];
      setData(rows);
    } catch (e) {
      console.error(e);
      setData([]);
    } finally {
      setLoading(false);
    }
  })();
}, []);


  if (unauth) return <p>กรุณาเข้าสู่ระบบ</p>;
  if (loading) return <p>Loading...</p>;

  const list = data.filter(r =>
    Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Employees</h2>
      <div className="toolbar">
        <input className="input-sm" placeholder="ค้นหา ชื่อ/รหัส/แผนก" value={q} onChange={e => setQ(e.target.value)} />
        <a className="btn-ghost" href="/hr/employees/Add/">เพิ่ม/แก้ไข</a>
        <a className="btn-ghost" href="#">ตรวจความพร้อม (Ready Check)</a>
      </div>

      <div className="table-card">
        <div className="pill" style={{ gridTemplateColumns: '1fr 2fr 1fr 1fr 120px' }}>
          <strong>รหัส</strong><strong>ชื่อ</strong><strong>แผนก</strong><strong>หัวหน้า</strong><span />
        </div>

        {list.length === 0 && <div className="pill"><em>ไม่พบข้อมูล</em></div>}

        {list.map((r, i) => (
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
