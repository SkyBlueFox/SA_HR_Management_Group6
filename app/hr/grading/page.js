'use client';
import { useState } from 'react';

// export default function Page(){
//   const [mode,setMode]=useState('fixed'); // fixed | curve
//   function simulate(){ alert('จำลองกระจายเกรด'); }
//   function confirm(){ alert('คำนวณจริง + บันทึกเกรด/result พร้อม snapshot'); }
//   return (
//     <div>
//       <h2 style={{color:'#0f2f75'}}>Grading</h2>
//       <div className="section">
//         <div className="radio">
//           <label><input type="radio" checked={mode==='fixed'} onChange={()=>setMode('fixed')} /> Fixed</label>
//           <label><input type="radio" checked={mode==='curve'} onChange={()=>setMode('curve')} /> Curve</label>
//         </div>
//         <div className="row" style={{gap:8,marginTop:8}}>
//           <button className="btn-ghost" onClick={simulate}>จำลองผล</button>
//           <button className="btn" onClick={confirm}>ยืนยันตัดเกรด</button>
//         </div>
//       </div>
//     </div>
//   );
// }



export default function Page() {
  const [mode, setMode] = useState('fixed')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)

  async function simulate() {
    setLoading(true)
    try {
      const res = await fetch('/api/evaluation?status=submitted')
      const data = await res.json()
      if (!data.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ')

      const scores = data.data.map(r => ({
        ...r,
        total_score: Number(r.total_score ?? 0)
      }))

      let simulated = []

      if (mode === 'fixed') {
        // --- Fixed grading ---
        simulated = scores.map(r => {
          const s = r.total_score
          let grade = 'F'
          if (s >= 4.5) grade = 'A'
          else if (s >= 4.0) grade = 'B'
          else if (s >= 3.0) grade = 'C'
          else if (s >= 2.0) grade = 'D'
          return { ...r, grade }
        })
      } else {
        // --- Curve grading ---
        const sorted = [...scores].sort((a, b) => b.total_score - a.total_score)
        const n = sorted.length
        simulated = sorted.map((r, i) => {
          const rank = (i + 1) / n
          let grade = 'F'
          if (rank <= 0.1) grade = 'A'
          else if (rank <= 0.3) grade = 'B'
          else if (rank <= 0.6) grade = 'C'
          else if (rank <= 0.9) grade = 'D'
          return { ...r, grade }
        })
      }

      setRows(simulated)
      alert(`จำลองผลแบบ ${mode === 'fixed' ? 'Fixed' : 'Curve'} สำเร็จ`)
    } catch (err) {
      alert('เกิดข้อผิดพลาด: ' + err.message)
    } finally {
      setLoading(false)
    }
  }


  async function finalize() {
    if (!confirm(`ยืนยันตัดเกรดจริงแบบ ${mode.toUpperCase()} หรือไม่?`)) return
    setLoading(true)
    try {
      const res = await fetch('/api/evaluation/finalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode })
      })
      const data = await res.json()
      if (!data.ok) throw new Error(data.message)
      alert('ตัดเกรดสำเร็จและบันทึก snapshot แล้ว')
    } catch (err) {
      alert('เกิดข้อผิดพลาด: ' + err.message)
    } finally {
      setLoading(false)
    }
  }



  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Grading</h2>

      <div className="section">
        <div className="radio">
          <label><input type="radio" checked={mode==='fixed'} onChange={()=>setMode('fixed')} /> Fixed</label>
          <label><input type="radio" checked={mode==='curve'} onChange={()=>setMode('curve')} /> Curve</label>
        </div>
        <div className="row" style={{ gap:8, marginTop:8 }}>
          <button className="btn-ghost" onClick={simulate} disabled={loading}>
            {loading ? 'กำลังจำลอง...' : 'จำลองผล'}
          </button>
          <button className="btn" onClick={finalize} disabled={loading}>
            {loading ? 'กำลังบันทึก...' : 'ยืนยันตัดเกรด'}
          </button>
          {/* <button className="btn" onClick={confirm}>ยืนยันตัดเกรด</button> */}
        </div>
      </div>

      {/* ✅ ส่วนแสดงผล */}
      <div className="table-card" style={{ marginTop: 16 }}>
        <div className="pill" style={{ gridTemplateColumns:'2fr 1fr 1fr 1fr' }}>
          <strong>พนักงาน</strong><strong>Subtotal</strong><strong>Total</strong><strong>Grade</strong>
        </div>
        {rows.length === 0 ? (
          <div className="pill"><div>ยังไม่มีข้อมูลจำลอง</div></div>
        ) : (
          rows.map((r, i) => (
            <div key={i} className="pill" style={{ gridTemplateColumns:'2fr 1fr 1fr 1fr' }}>
              <div>{r.employee_name}</div>
              <div>Perf {r.subtotal_performance ?? 0} • Beh {r.subtotal_behavior ?? 0}</div>
              <div>{r.total_score ?? '-'}</div>
              <div>{r.grade ?? '-'}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

