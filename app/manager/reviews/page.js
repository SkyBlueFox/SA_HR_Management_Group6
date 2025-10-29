// import Link from 'next/link';


// export default function Page(){
//   const pending = [
//     { id:'EMP-2101', name:'Pim S.', due:'12/11/2025', round:'Mid-year 2025' },
//     { id:'EMP-2107', name:'Oak T.', due:'14/11/2025', round:'Mid-year 2025' },
//     { id:'EMP-2109', name:'Fon K.', due:'15/11/2025', round:'Mid-year 2025' },
//   ];
//   return (
//     <div>
//       <h2 style={{color:'#0f2f75'}}>Pending Reviews</h2>
//       <div className="table-card">
//         <div style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 120px',gap:12,marginBottom:8,color:'#64748B'}}>
//           <strong>พนักงาน</strong><strong>รอบ</strong><strong>กำหนด</strong><span/>
//         </div>
//         {pending.map(p=>(
//           <div key={p.id} className="pill" style={{gridTemplateColumns:'2fr 1fr 1fr 120px'}}>
//             <div>{p.id} {p.name}</div>
//             <div>{p.round}</div>
//             <div>{p.due}</div>
//             <div><Link className="btn" href={`/manager/reviews/${p.id}`}>ประเมิน</Link></div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }


'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function Page() {
  const [evaluations, setEvaluations] = useState([])

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/evaluation', { cache: 'no-store' })
      const data = await res.json()
      if (data.ok) {
        const drafts = data.data.filter(ev => ev.status === 'draft')
        setEvaluations(drafts)
      }
    }
    load()
  }, [])


  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Pending Reviews</h2>
      <div className="table-card">
        <div style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 120px',gap:12,marginBottom:8,color:'#64748B'}}>
            <strong>พนักงาน</strong><strong>รอบ</strong><strong>กำหนด</strong><span/>
         </div>
        {evaluations.length > 0 ? (
          evaluations.map(ev => (
            <div key={ev.evaluation_id} className="pill"style={{gridTemplateColumns:'2fr 1fr 1fr 120px'}}>
              <div>{ev.employee_name}</div>
              <div>{ev.round_name}</div>
             <div>{ev.end_date?.slice(0, 10)}</div>
              <div>
                <Link className="btn" href={`/manager/reviews/${ev.evaluation_id}`}>
                  ประเมิน
                </Link>
              </div>
            </div>
          ))
        ) : (
          <p>ไม่มีรายการรอประเมิน</p>
        )}
      </div>
    </div>
  )
}
