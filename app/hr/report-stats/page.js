'use client'
import { useState, useEffect } from 'react'

export default function Page() {
  const [rounds, setRounds] = useState([])
  const [selectedRound, setSelectedRound] = useState('')
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(false)

  async function loadRounds() {
    try {
      const res = await fetch('/api/evaluation/rounds', { cache: 'no-store' })
      const data = await res.json()
      if (data.ok && Array.isArray(data.data)) {
        setRounds(data.data)
        if (data.data.length > 0) setSelectedRound(data.data[0].round_id)
      }
    } catch (err) {
      console.error('โหลดรอบประเมินไม่สำเร็จ:', err)
    }
  }

  // โหลด logs การเปิดอ่านรายงาน
  async function loadLogs(round_id) {
    if (!round_id) return
    setLoading(true)
    try {
      const res = await fetch(`/api/system/read-receipts?round_id=${round_id}`, { cache: 'no-store' })
      const data = await res.json()
      if (data.ok && Array.isArray(data.data)) setLogs(data.data)
      else setLogs([])
    } catch (err) {
      console.error('โหลด logs ไม่สำเร็จ:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRounds()
  }, [])

  useEffect(() => {
    if (selectedRound) loadLogs(selectedRound)
  }, [selectedRound])

  // สรุปสถิติรวม
  const total = logs.length
  const viewed = logs.filter(l => l.status === 'viewed').length
  const pending = logs.filter(l => l.status === 'pending').length
  const percent = total ? ((viewed / total) * 100).toFixed(0) : 0

  return (
    <main className="content">
      <h2 style={{ color: '#0f2f75' }}>Report View Statistics</h2>

      <div style={{ marginTop: 12, marginBottom: 20 }}>
        <label style={{ fontWeight: 600, marginRight: 8 }}>Evaluation Round:</label>
        <select
          className="input"
          value={selectedRound}
          onChange={e => setSelectedRound(e.target.value)}
          style={{ minWidth: 200 }}
        >
          {rounds.map(r => (
            <option key={r.round_id} value={r.round_id}>
              {r.round_name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div className="card" style={{ flex: '1 1 180px', padding: 12, background: '#f9fafb' }}>
          <strong>Total Reports</strong>
          <p style={{ fontSize: 22, margin: 4 }}>{total}</p>
        </div>
        <div className="card" style={{ flex: '1 1 180px', padding: 12, background: '#ecfdf5' }}>
          <strong>Viewed</strong>
          <p style={{ fontSize: 22, margin: 4, color: '#15803d' }}>{viewed}</p>
        </div>
        <div className="card" style={{ flex: '1 1 180px', padding: 12, background: '#fef2f2' }}>
          <strong>Pending</strong>
          <p style={{ fontSize: 22, margin: 4, color: '#dc2626' }}>{pending}</p>
        </div>
        <div className="card" style={{ flex: '1 1 180px', padding: 12, background: '#eff6ff' }}>
          <strong>Viewed %</strong>
          <p style={{ fontSize: 22, margin: 4, color: '#1d4ed8' }}>{percent}%</p>
        </div>
      </div>

      <div className="table-card">
        <div className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr' }}>
          <strong>Employee</strong>
          <strong>Last Viewed</strong>
          <strong>Status</strong>
        </div>

        {loading ? (
          <div className="pill"><div>กำลังโหลด...</div></div>
        ) : logs.length === 0 ? (
          <div className="pill"><div>ไม่มีข้อมูลการเปิดอ่าน</div></div>
        ) : (
          logs.map((r, i) => (
            <div key={i} className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr' }}>
              <div>{r.employee_name}</div>
              <div>{r.viewed_at ? r.viewed_at.slice(0, 10) : '-'}</div>
              <div style={{ color: r.status === 'pending' ? '#dc2626' : '#15803d' }}>
                {r.status}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  )
}
