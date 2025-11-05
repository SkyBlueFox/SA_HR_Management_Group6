// 'use client';
// export default function Page(){
//   function build(){ alert('เรนเดอร์ข้อมูลเป็นไฟล์รายงาน'); }
//   function send(){ alert('ส่งลิงก์รายงาน + บันทึกสถานะ'); }
//   return (
//     <div>
//       <h2 style={{color:'#0f2f75'}}>Reports & Analytics</h2>
//       <div className="row" style={{gap:8}}>
//         <button className="btn" onClick={build}>สร้างรายงาน</button>
//         <button className="btn-ghost" onClick={send}>ส่งรายงาน</button>
//       </div>
//       <div className="table-card" style={{marginTop:12}}>
//         <div className="pill" style={{gridTemplateColumns:'2fr 1fr 1fr 140px'}}>
//           <strong>รายงาน</strong><strong>สถานะ</strong><strong>อัปเดต</strong><span/>
//         </div>
//         <div className="pill" style={{gridTemplateColumns:'2fr 1fr 1fr 140px'}}>
//           <div>สรุป Mid-year 2025</div><div>พร้อมส่ง</div><div>20/11/2025</div>
//           <div><a className="btn" href="#">ดาวน์โหลด</a></div>
//         </div>
//       </div>
//     </div>
//   );
// }






'use client'
import { useState, useEffect } from 'react'

export default function Page() {
  const [evaluations, setEvaluations] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [latestRound, setLatestRound] = useState('')
  const [roundStatus, setRoundStatus] = useState('')


  // โหลดข้อมูลการประเมิน
  // async function loadEvaluations() {
  //   const res = await fetch('/api/evaluation?latest=true', { cache: 'no-store' })
  //   const data = await res.json()
  //   if (data.ok) {
  //     setEvaluations(data.data || [])
  //     if (data.data?.length) {
  //       const latest = [...data.data].sort((a, b) => new Date(b.end_date) - new Date(a.end_date))[0]
  //       setLatestRound(latest.round_name)
  //       setRoundStatus(latest.round_status)
  //     }
  //   }
  // }


  async function loadEvaluations() {
  try {
    const res = await fetch('/api/evaluation', { cache: 'no-store' })
    const data = await res.json()
    if (!data.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ')

    const latestRound = (data.data || []).filter(
      r => r.round_status !== 'approved'
    )

    if (!latestRound.length) {
      setEvaluations([])
      setLatestRound('')
      setRoundStatus('')
      alert('ไม่มีรอบที่เปิดอยู่')
      return
    }

    setEvaluations(latestRound)
    setLatestRound(latestRound[0].round_name)
    setRoundStatus(latestRound[0].round_status)
  } catch (err) {
    console.error('โหลดข้อมูลไม่สำเร็จ:', err)
  }
}


  async function loadReports() {
    const res = await fetch('/api/system/report', { cache: 'no-store' })
    const data = await res.json()
    if (data.ok) setReports(data.data || [])
  }

  useEffect(() => {
    loadEvaluations()
    loadReports()
  }, [])


  function allEvaluationsApproved() { 
    const invalid = evaluations.filter(
      ev => ev.round_name === latestRound && ev.status !== 'submitted'
    )
    if (invalid.length > 0) {
      alert(`พบ ${invalid.length} ใบประเมินในรอบ "${latestRound}" ที่ยังไม่อนุมัติ`)
      return false
    }
    return true
  }

  // --- สร้างรายงานรอบล่าสุด --- //
  async function buildAll() {
    if (!evaluations.length) return alert('ไม่มีข้อมูลการประเมิน')
    if (!latestRound) return alert('ไม่พบรอบล่าสุด')
    if (!allEvaluationsApproved()) return

    setLoading(true)
    let success = 0, fail = 0

    for (const ev of evaluations) {
      const exists = reports.some(r => r.evaluation_id === ev.evaluation_id)
      if (exists || ev.round_name !== latestRound) continue

      try {
        const res = await fetch('/api/system/report/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            evaluation_id: ev.evaluation_id,
            filters: { round: ev.round_name },
          }),
        })
        const data = await res.json()
        if (data.ok) success++
        else fail++
      } catch {
        fail++
      }
    }

    alert(`สร้างรายงานสำเร็จ ${success} รายการ, ล้มเหลว ${fail}`)
    await loadReports()
    setLoading(false)
  }

  // --- ส่งรายงานให้ทุกคนในรอบล่าสุด --- //
  async function sendAll() {
    if (!latestRound) return alert('ไม่พบรอบล่าสุด')
    if (!allEvaluationsApproved()) return

    const toSend = reports.filter(r => r.round_name === latestRound)
    if (!toSend.length) return alert('ไม่มีรายงานในรอบล่าสุด')

    setLoading(true)
    let success = 0, fail = 0

    for (const r of toSend) {
      try {
        const res = await fetch('/api/system/report/share', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            report_id: r.report_id,
            recipients: [r.employee_email, r.lead_email, r.hr_email],
            scope: 'internal',
            expire_at: '2025-12-31',
          }),
        })
        const data = await res.json()
        if (data.ok) success++
        else fail++
      } catch {
        fail++
      }
    }

    alert(`ส่งรายงานสำเร็จ ${success} รายการ, ล้มเหลว ${fail}`)
    setLoading(false)
  }

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Reports & Analytics</h2>

      <div className="section" style={{ marginBottom: 8 }}>
        <label style={{ color: '#64748B' }}>รอบล่าสุดที่จะสร้างรายงาน:</label>
        <input
          type="text"
          className="input"
          value={latestRound || 'ไม่พบรอบล่าสุด'}
          readOnly
          style={{ width: '100%', background: '#f8fafc', marginTop: 4 }}
        />
      </div>

      {roundStatus === 'closed' ? (
        <p style={{ color: '#dc2626', marginTop: 12 }}>
          รอบ "{latestRound}" ถูกปิดแล้ว ไม่สามารถสร้างหรือส่งรายงานได้
        </p>
      ) : (
        <div className="row" style={{ gap: 8 }}>
          <button className="btn" onClick={buildAll} disabled={loading}>
            {loading ? 'กำลังสร้าง...' : 'สร้างรายงานรอบล่าสุด'}
          </button>
          <button className="btn-ghost" onClick={sendAll} disabled={loading}>
            {loading ? 'กำลังส่ง...' : 'ส่งรายงานรอบล่าสุด'}
          </button>
        </div>
      )}



      <div className="table-card" style={{ marginTop: 12 }}>
        <div className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 140px' }}>
          <strong>รายงาน</strong><strong>สถานะ</strong><strong>อัปเดต</strong><span />
        </div>

        {reports.length === 0 ? (
            <div className="muted" style={{ padding: 8 }}>ไม่มีรายงาน</div>
          ) : (
            reports
              .filter(r => r.round_name === latestRound && r.round_status !== 'approved')
              .map((r, i) => (
                <div key={i} className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 140px' }}>
                  <div>{r.file_name || `${r.emp_number}-${r.round_name}.pdf`}</div>
                  <div>{r.status || 'พร้อมส่ง'}</div>
                  <div>{r.generated_at?.slice(0, 10)}</div>
                  <div>
                    <a
                      className="btn"
                      href={`/api/report/${r.report_id}/download`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      ดาวน์โหลด
                    </a>
                  </div>
                </div>
              ))
          )}

      </div>
    </div>
  )
}
