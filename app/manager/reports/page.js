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

      const reports = Array.isArray(data.data) ? data.data : []
      setReports(reports)

      if (reports.length === 0) console.warn('ไม่มีรายงานในขอบเขตนี้')
    } catch (err) {
      console.error('Load reports error:', err)
      alert('เกิดข้อผิดพลาดในการโหลดรายงาน')
    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    loadReports()
  }, [])

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Reports</h2>

      <div className="table-card">
        <div
          className="pill"
          style={{ gridTemplateColumns: '2fr 1fr 1fr 120px', background: 'transparent' }}
        >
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
            <div
              key={i}
              className="pill"
              style={{ gridTemplateColumns: '2fr 1fr 1fr 120px' }}
            >
              <div>{r.file_name || r.report_name || `Report #${r.report_id}`}</div>
              <div>{r.employee_name || r.created_by || '-'}</div>
              <div>{r.generated_at?.slice(0, 10)}</div>
              <div>
                <a
                  className="btn"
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
