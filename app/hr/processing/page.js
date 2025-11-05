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
  const [isComplete, setIsComplete] = useState(false)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)

  const [roundStatus, setRoundStatus] = useState('')


  // โหลดเฉพาะพนักงานที่ status = "submitted"
  async function load() {
    try {
      const res = await fetch('/api/evaluation', { cache: 'no-store' })
      const data = await res.json()
      if (data.ok) {
      const submittedOnly = data.data.filter(r => r.status === 'submitted')
      setRows(submittedOnly)

      // if (data.data?.length) {
      //   const latest = [...data.data].sort((a,b)=> new Date(b.end_date)-new Date(a.end_date))[0]
      //   setRoundStatus(latest.round_status)
      // }

      if (data.ok && data.data?.length) {
      const active = data.data.find(r => r.round_status)   // หาค่ารอบที่มี status
      setRoundStatus(active?.round_status || '')
      const submittedOnly = data.data.filter(r => r.status === 'submitted')
      setRows(submittedOnly)
    }
    }
    } catch (err) {
      console.error('โหลดข้อมูลไม่สำเร็จ:', err)
    }
  }

  useEffect(() => { load() }, [])



async function validate() {
  try {
    const res = await fetch('/api/evaluation/scores', { cache: 'no-store' })
    const data = await res.json()
    if (!data.ok || !data.data?.length) {
      alert('ยังไม่มีข้อมูลพนักงานให้ตรวจสอบ')
      setIsComplete(false)
      return
    }

    const rows = data.data
    const incomplete = rows.filter(r =>
      r.performance == null || r.behavior == null || r.attendance == null ||
      r.performance <= 0 || r.behavior <= 0 || r.attendance <= 0
    )

    if (incomplete.length > 0) {
      alert(`พบข้อมูลไม่ครบของ ${incomplete.length} คน เช่น ${incomplete[0].employee_name}`)
      setIsComplete(false)
    } else {
      alert('คะแนนครบทุกคนแล้ว')
      setIsComplete(true)
    }
  } catch (err) {
    console.error('validate error:', err)
    alert('โหลดข้อมูลไม่สำเร็จ')
  }
}


  // 1) คำนวณรวมคะแนนทั้งหมด


  const [showScores, setShowScores] = useState(false)
  const [showResults, setShowResults] = useState(false)

  async function calc() {
    setLoading(true)
    try {
      const res = await fetch('/api/evaluation/recalculate', { method: 'POST' })
      const data = await res.json()
      if (!data.ok) throw new Error(data.message || 'ไม่สำเร็จ')
      alert('คำนวณคะแนนรวมสำเร็จ')
      await load()
      setShowScores(true)    // แสดง subtotal + total
      setShowResults(false)  // ยังไม่แสดง result_candidate
    } catch (err) {
      alert('เกิดข้อผิดพลาด: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  function summarize() {
    const allComplete = rows.every(r => r.result_candidate !== 'pending')
    if (!allComplete) {
      alert('ยังมีพนักงานที่ยังไม่ผ่านการคำนวณหรือกรอกคะแนนครบ')
      return
    }

    alert('สรุปผลรวมสำเร็จ')
    setShowResults(true) 
  }





  return ( 
    <div>
      <h2 style={{ color: '#0f2f75' }}>Processing</h2>

      <div className="row" style={{ gap: 12 }}>
       <button
          className="btn"
          onClick={calc}
          disabled={loading || !isComplete || roundStatus === 'closed'}
        >
          {loading ? 'กำลังคำนวณ...' : 'คำนวณคะแนนรวม'}
        </button>
        {/* <button className="btn-ghost" onClick={validate || roundStatus === 'closed' }>ตรวจความครบ</button> */}
        <button
          className="btn-ghost"
          onClick={validate}
          disabled={roundStatus === 'closed'}
        >
          ตรวจความครบ
        </button>


        <button
          className="btn"
          onClick={summarize}
          disabled={!isComplete || roundStatus === 'closed'}
        >
          สรุปผล
        </button>
        {roundStatus === 'closed' && (
          <p className="muted" style={{ color: '#dc2626', marginTop: 8 }}>
            รอบการประเมินนี้ถูกปิดแล้ว ไม่สามารถคำนวณหรือสรุปผลได้
          </p>
        )}


      </div>

      <div className="table-card" style={{ marginTop: 12 }}>
        <div className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
          <strong>พนักงาน</strong><strong>Subtotal</strong><strong>Total</strong><strong>Result</strong>
        </div>

        {rows.length === 0 ? (
          <div className="pill"><div>ไม่พบข้อมูล</div></div>
        ) : (
          rows.map((r, i) => (
            <div className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
              <div>{r.employee_name}</div>
              <div>
                {showScores
                  ? <>Perf {r.subtotal_performance ?? '-'} • Beh {r.subtotal_behavior ?? '-'} • Att {r.subtotal_attendance ?? '-'}</>
                  : '-'}
              </div>
              <div>{showScores ? (r.total_score ?? '-') : '-'}</div>
              <div>{showResults ? (r.result_candidate ?? '-') : '-'}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
