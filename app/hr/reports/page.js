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

  // โหลดข้อมูลการประเมิน (เฉพาะรอบล่าสุด)
  async function loadEvaluations() {
    const res = await fetch('/api/evaluation?status=submitted&latest=true', { cache: 'no-store' })
    const data = await res.json()
    if (data.ok) setEvaluations(data.data || [])
  }

  // โหลดรายงานทั้งหมด
  async function loadReports() {
    const res = await fetch('/api/system/report', { cache: 'no-store' })
    const data = await res.json()
    if (data.ok) setReports(data.data || [])
  }

  useEffect(() => {
    loadEvaluations()
    loadReports()
  }, [])

  // --- สร้างรายงานทั้งหมดในรอบล่าสุด (เฉพาะที่ยังไม่มี) --- //
  async function buildAll() {
    if (!evaluations.length) return alert('ไม่มีข้อมูลการประเมิน')
    setLoading(true)

    let success = 0, fail = 0

    const latestRound = [...evaluations]
      .sort((a, b) => new Date(b.end_date) - new Date(a.end_date))[0]?.round_name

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
    const latestRound = [...evaluations]
      .sort((a, b) => new Date(b.end_date) - new Date(a.end_date))[0]?.round_name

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
            recipients: [
              r.employee_email, // พนักงานเจ้าของรายงาน
              r.lead_email,     // หัวหน้า
              r.hr_email        // HR
            ],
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

      <div className="row" style={{ gap: 8 }}>
        <button className="btn" onClick={buildAll} disabled={loading}>
          {loading ? 'กำลังสร้าง...' : 'สร้างรายงานรอบล่าสุด'}
        </button>
        <button className="btn-ghost" onClick={sendAll} disabled={loading}>
          {loading ? 'กำลังส่ง...' : 'ส่งรายงานรอบล่าสุด'}
        </button>
      </div>

      <div className="table-card" style={{ marginTop: 12 }}>
        <div className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 140px' }}>
          <strong>รายงาน</strong><strong>สถานะ</strong><strong>อัปเดต</strong><span />
        </div>

        {reports.length === 0 ? (
          <div className="muted" style={{ padding: 8 }}>ไม่มีรายงาน</div>
        ) : (
          reports.map((r, i) => (
            <div
              key={i}
              className="pill"
              style={{ gridTemplateColumns: '2fr 1fr 1fr 140px' }}
            >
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


