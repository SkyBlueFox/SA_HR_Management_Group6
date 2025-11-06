'use client'
import { useEffect, useState } from 'react'

export default function Page() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)

  async function loadReports(scope = 'lead') {
    setLoading(true)
    try {
      const res = await fetch(`/api/system/report?scope=${scope}`, { cache: 'no-store' })
      const data = await res.json()
      if (!data.ok) throw new Error(data.message || 'โหลดรายงานไม่สำเร็จ')
      setReports(Array.isArray(data.data) ? data.data : [])
    } catch (err) {
      console.error('Load reports error:', err)
      alert('เกิดข้อผิดพลาดในการโหลดรายงาน')
    } finally {
      setLoading(false)
    }
  }

  async function openFile(report_id) {
    try {
      const res = await fetch(`/api/system/report/file/${report_id}`, { cache: 'no-store' })
      if (!res.ok) throw new Error('ไม่สามารถเปิดไฟล์ได้')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank')
    } catch (err) {
      console.error('Open file error:', err)
      alert('ไม่สามารถเปิดไฟล์ได้')
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Reports</h2>

      <div className="table-card">
        <div className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 140px', background: 'transparent' }}>
          <strong>ชื่อรายงาน</strong>
          <strong>พนักงาน</strong>
          <strong>วันที่</strong>
          <span />
        </div>

        {loading ? (
          <div className="muted" style={{ padding: 8 }}>กำลังโหลด...</div>
        ) : reports.length === 0 ? (
          <div className="muted" style={{ padding: 8 }}>ไม่มีรายงานในขอบเขตของคุณ</div>
        ) : (
          reports.map((r, i) => (
            <div key={i} className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 140px' }}>
              <div>{r.file_name || r.report_name || `Report #${r.report_id}`}</div>
              <div>{r.employee_name || '-'}</div>
              <div>{r.generated_at?.slice(0, 10)}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn" onClick={() => openFile(r.report_id)}>เปิด</button>
                <a
                  className="btn-ghost"
                  href={`/api/system/report/${r.report_id}/download`}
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
