// 'use client';
// export default function Page(){
//   function calc(){ alert('คำนวณ weighted total + resultCandidate'); }
//   function validate(){ alert('ตรวจความครบถ้วน + ไฮไลต์ที่ขาด'); }
//   function summarize(){ alert('สรุปผล เกรด ข้อความสรุป และรีเฟรช UI'); }
//   return (
//     <div>
//       <h2 style={{color:'#0f2f75'}}>Processing</h2>
//       <div className="row" style={{gap:12}}>
//         <button className="btn" onClick={calc}>คำนวณคะแนนรวม</button>
//         <button className="btn-ghost" onClick={validate}>ตรวจความครบ</button>
//         <button className="btn" onClick={summarize}>สรุปผล</button>
//       </div>
//       <div className="table-card" style={{marginTop:12}}>
//         <div className="pill" style={{gridTemplateColumns:'2fr 1fr 1fr 1fr'}}>
//           <strong>พนักงาน</strong><strong>Subtotal</strong><strong>Total</strong><strong>Result</strong>
//         </div>
//         <div className="pill" style={{gridTemplateColumns:'2fr 1fr 1fr 1fr'}}>
//           <div>EMP-203 Mali P.</div><div>Perf 3.9 • Beh 4.2</div><div>4.05</div><div>pass</div>
//         </div>
//       </div>
//     </div>
//   );
// }














'use client'
import { useState, useEffect } from 'react'

export default function Page() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)

  // โหลดเฉพาะพนักงานที่ status = "submitted"
  async function load() {
    try {
      const res = await fetch('/api/evaluation?status=submitted', { cache: 'no-store' })
      const data = await res.json()
      if (data.ok) setRows(data.data || [])
    } catch (err) {
      console.error('โหลดข้อมูลไม่สำเร็จ:', err)
    }
  }

  useEffect(() => { load() }, [])

  // 1) คำนวณรวมคะแนนทั้งหมด
  async function calc() {
    setLoading(true)
    try {
      const res = await fetch('/api/evaluation/recalculate', { method: 'POST' })
      const data = await res.json()
      if (!data.ok) throw new Error(data.message || 'ไม่สำเร็จ')
      alert('คำนวณคะแนนรวมสำเร็จ')
      await load() // โหลดใหม่หลังคำนวณ
    } catch (err) {
      alert('เกิดข้อผิดพลาด: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  function validate() {
    const incomplete = rows.filter(r =>
      r.subtotal_performance == null || r.subtotal_behavior == null
    )
    if (incomplete.length > 0) {
      alert(`พบข้อมูลไม่ครบของ ${incomplete.length} คน เช่น ${incomplete[0].employee_name}`)
      setRows(prev =>
        [...incomplete, ...prev.filter(p => !incomplete.includes(p))]
      )
    } else {
      alert('คะแนนครบทุกคนแล้ว')
    }
  }

  function summarize() {
  const allComplete = rows.every(r => r.result_candidate !== 'pending')

  if (!allComplete) {
    alert('ยังมีพนักงานที่ยังไม่ผ่านการคำนวณหรือกรอกคะแนนครบ')
    return
  }

  alert('สรุปผลรวมสำเร็จ')
}


  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Processing</h2>

      <div className="row" style={{ gap: 12 }}>
        <button className="btn" onClick={calc} disabled={loading}>
          {loading ? 'กำลังคำนวณ...' : 'คำนวณคะแนนรวม'}
        </button>
        <button className="btn-ghost" onClick={validate}>ตรวจความครบ</button>
        <button className="btn" onClick={summarize}>สรุปผล</button>
      </div>

      <div className="table-card" style={{ marginTop: 12 }}>
        <div className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
          <strong>พนักงาน</strong><strong>Subtotal</strong><strong>Total</strong><strong>Result</strong>
        </div>

        {rows.length === 0 ? (
          <div className="pill"><div>ไม่พบข้อมูล</div></div>
        ) : (
          rows.map((r, i) => (
            <div key={i} className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
              <div>{r.employee_name}</div>
              <div>
                Perf {r.subtotal_performance ?? '-'} • Beh {r.subtotal_behavior ?? '-'} • Att {r.subtotal_attendance ?? '-'}
              </div>
              <div>{r.total_score ?? '-'}</div>
              <div>{r.result_candidate ?? '-'}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
