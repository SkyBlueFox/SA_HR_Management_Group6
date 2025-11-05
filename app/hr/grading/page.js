'use client';
import { useState, useEffect} from 'react';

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
  const [isReady, setIsReady] = useState(false)
  const [showGrades, setShowGrades] = useState(false)

  const [roundStatus, setRoundStatus] = useState('')


  // โหลดข้อมูลพนักงานทั้งหมด
  async function load() {
  try {
    const res = await fetch('/api/evaluation', { cache: 'no-store' })
    const data = await res.json()
    if (!data.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ')

    // กรองเฉพาะใบที่ส่งแล้วแต่ยังไม่ approved
    const latestRound = (data.data || []).filter(r =>
      r.status === 'submitted' &&
      r.round_status !== 'approved'
    )

    if (!latestRound.length) {
      setRows([])
      alert('ไม่มีข้อมูลที่อยู่ในรอบที่เปิดอยู่')
      return
    }

    // กรองเฉพาะที่คะแนนครบทุกช่อง
    const filtered = latestRound.filter(r =>
      Number(r.subtotal_performance) > 0 &&
      Number(r.subtotal_behavior) > 0 &&
      Number(r.subtotal_attendance) > 0
    )

    if (!filtered.length) {
      setRows([])
      alert('ไม่มีข้อมูลที่คะแนนครบในรอบล่าสุด')
      return
    }

    setRows(filtered)
    setIsReady(filtered.length > 0)
    setRoundStatus(filtered[0].round_status || '')

  } catch (err) {
    console.error('โหลดข้อมูลไม่สำเร็จ:', err)
  }
}

  useEffect(() => { load() }, [])

  // จำลองผลตัดเกรด
  async function simulate() {
  if (!isReady) return alert('คะแนนพนักงานยังไม่ครบทุกคน')
  setLoading(true)
  try {
    const scores = rows.map(r => {
      const perf = Number(r.subtotal_performance) || 0
      const behv = Number(r.subtotal_behavior) || 0
      const att  = Number(r.subtotal_attendance) || 0
      const total = perf + behv + att

      // จำกัดคะแนนไม่เกิน 5
      const total_score = Number(Math.min(total, 5).toFixed(2))


      return { ...r, total_score }
    })

    let simulated = []
    if (mode === 'fixed') {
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
    setShowGrades(true)
    alert(`จำลองผลแบบ ${mode === 'fixed' ? 'Fixed' : 'Curve'} สำเร็จ`)
  } catch (err) {
    alert('เกิดข้อผิดพลาด: ' + err.message)
  } finally {
    setLoading(false)
  }
}


  // ยืนยันตัดเกรดจริง
  async function finalize() {
    if (!isReady) return alert('คะแนนพนักงานยังไม่ครบทุกคน')
    if (!showGrades) return alert('กรุณาจำลองผลก่อนตัดเกรดจริง')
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

        <div className="row" style={{ gap: 8, marginTop: 8 }}>
          <button className="btn-ghost" onClick={simulate} disabled={loading || !isReady || roundStatus === 'closed'}>
            {loading ? 'กำลังจำลอง...' : 'จำลองผล'}
          </button>
          <button className="btn" onClick={finalize} disabled={loading || !isReady || roundStatus === 'closed'}>
            {loading ? 'กำลังบันทึก...' : 'ยืนยันตัดเกรด'}
          </button>
        </div>

        {!isReady && (
          <p className="muted" style={{ marginTop: 8 }}>
            * คะแนนพนักงานยังไม่ครบทุกช่อง (Performance / Behavior / Attendance)
          </p>
        )}
      </div>

      {/* ตารางแสดงผล */}
      <div className="table-card" style={{ marginTop: 16 }}>
        <div className="pill" style={{ gridTemplateColumns:'2fr 1fr 1fr 1fr' }}>
          <strong>พนักงาน</strong><strong>Subtotal</strong><strong>Total</strong><strong>Grade</strong>
        </div>

        {roundStatus === 'closed' ? (
          <div className="muted" style={{ padding: 8 }}>
            รอบประเมินถูกปิดแล้ว ไม่มีข้อมูลให้แสดง
          </div>
        ) : (
          rows.map((r, i) => (
            <div key={i} className="pill" style={{ gridTemplateColumns:'2fr 1fr 1fr 1fr' }}>
              <div>{r.employee_name}</div>
              <div>
                Perf {r.subtotal_performance ?? 0} • Beh {r.subtotal_behavior ?? 0} • Att {r.subtotal_attendance ?? 0}
              </div>
              <div>{((Number(r.subtotal_performance) + Number(r.subtotal_behavior) + Number(r.subtotal_attendance))).toFixed(2)}</div>
              <div>{showGrades ? (r.grade ?? '-') : '-'}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

