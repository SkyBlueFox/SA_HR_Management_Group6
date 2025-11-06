'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

export default function Page() {
  const { data: session, status } = useSession()
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (status !== 'authenticated' || !session?.user?.id) return
    async function load() {
      setLoading(true)
      try {
        const res = await fetch(`/api/evaluation/myresults?user_id=${session.user.id}`, { cache: 'no-store' })
        const data = await res.json()
        if (data.ok) setResults(data.data || [])
      } catch (err) {
        console.error('โหลดผลประเมินล้มเหลว:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [status, session])

  // เปิดไฟล์ PDF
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

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>My Evaluation Results</h2>

      <div className="table-card">
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 180px',
          gap: 12,
          marginBottom: 8,
          color: '#64748B'
        }}>
          <strong>Evaluation Round</strong>
          <strong>Status</strong>
          <strong>Total Score</strong>
          <span />
        </div>

        {loading ? (
          <div className="muted" style={{ padding: 8 }}>กำลังโหลด...</div>
        ) : results.length === 0 ? (
          <div className="muted" style={{ padding: 8 }}>No evaluation results</div>
        ) : (
          results.map((r, i) => (
            <div key={i} className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 180px' }}>
              <div>{r.round_name}</div>
              <div>{r.status}</div>
              <div>{r.total_score ?? '-'}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {r.report_id ? (
                  <>
                    <button className="btn" onClick={() => openFile(r.report_id)}>เปิด</button>
                    <a
                      className="btn-ghost"
                      href={`/api/system/report/${r.report_id}/download`}
                      target="_blank"
                    >
                      ดาวน์โหลด
                    </a>
                  </>
                ) : (
                  <button className="btn" disabled>Pending</button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
