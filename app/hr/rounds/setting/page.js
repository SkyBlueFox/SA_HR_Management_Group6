'use client'
import { useState, useEffect } from 'react'

export default function Page() {
  const [rounds, setRounds] = useState([])
  const [selectedRound, setSelectedRound] = useState('')
  const [config, setConfig] = useState({
    start_date: '',
    end_date: '',
    freeze_date: '',
    deadline: '',
    weights: { performance: 40, behavior: 40, attendance: 20 },
    grade_cut: { A: 4.5, B: 4.0, C: 3.0, D: 2.0 },
    frozen: false,
  })

  // mock load rounds
  useEffect(() => {
    const mock = [
      { id: 1, name: 'Mid-year 2025' },
      { id: 2, name: 'Year-end 2024' }
    ]
    setRounds(mock)
    setSelectedRound(mock[0].id)
  }, [])

  function updateWeight(k, v) {
    setConfig(s => ({ ...s, weights: { ...s.weights, [k]: Number(v) } }))
  }

  function updateGradeCut(k, v) {
    setConfig(s => ({ ...s, grade_cut: { ...s.grade_cut, [k]: Number(v) } }))
  }

  function toggleFreeze() {
    setConfig(s => ({ ...s, frozen: !s.frozen }))
  }

  function saveConfig() {
    alert('บันทึกการตั้งค่าเรียบร้อย (mock)')
    // ต่อ API: POST /api/evaluation/rounds/config
  }

  return (
    <main className="content" style={{ maxWidth: 960, margin: '0 auto' }}>
      <h2 style={{ color: '#0f2f75' }}>Configure Round Window & Grade Scheme</h2>

      {/* เลือกรอบ */}
      <div style={{ marginTop: 12, marginBottom: 20 }}>
        <label style={{ fontWeight: 600, marginRight: 8 }}>Evaluation Round:</label>
        <select
          className="input"
          value={selectedRound}
          onChange={e => setSelectedRound(e.target.value)}
          style={{ minWidth: 200 }}
        >
          {rounds.map(r => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>

      {/* ตั้งค่าเวลา */}
      <section className="section" style={{ background: '#f9fafb' }}>
        <h3>📅 Round Window</h3>
        <div className="settings-grid">
          <label>Start Date</label>
          <input type="date" className="input" value={config.start_date} onChange={e => setConfig(s => ({ ...s, start_date: e.target.value }))} />
          <label>End Date</label>
          <input type="date" className="input" value={config.end_date} onChange={e => setConfig(s => ({ ...s, end_date: e.target.value }))} />
          <label>Freeze Date</label>
          <input type="date" className="input" value={config.freeze_date} onChange={e => setConfig(s => ({ ...s, freeze_date: e.target.value }))} />
          <label>Final Deadline</label>
          <input type="date" className="input" value={config.deadline} onChange={e => setConfig(s => ({ ...s, deadline: e.target.value }))} />
        </div>
      </section>

      {/* น้ำหนักคะแนน */}
      <section className="section" style={{ background: '#fff' }}>
        <h3>⚖️ Weight Distribution</h3>
        <div className="settings-grid">
          <label>Performance (%)</label>
          <input type="number" className="input" value={config.weights.performance} onChange={e => updateWeight('performance', e.target.value)} />
          <label>Behavior (%)</label>
          <input type="number" className="input" value={config.weights.behavior} onChange={e => updateWeight('behavior', e.target.value)} />
          <label>Attendance (%)</label>
          <input type="number" className="input" value={config.weights.attendance} onChange={e => updateWeight('attendance', e.target.value)} />
        </div>
      </section>

      {/* เกณฑ์ตัดเกรด */}
      <section className="section" style={{ background: '#f9fafb' }}>
        <h3>🎯 Grade Cut Scheme</h3>
        <div className="settings-grid">
          <label>A ≥</label>
          <input type="number" className="input" value={config.grade_cut.A} onChange={e => updateGradeCut('A', e.target.value)} />
          <label>B ≥</label>
          <input type="number" className="input" value={config.grade_cut.B} onChange={e => updateGradeCut('B', e.target.value)} />
          <label>C ≥</label>
          <input type="number" className="input" value={config.grade_cut.C} onChange={e => updateGradeCut('C', e.target.value)} />
          <label>D ≥</label>
          <input type="number" className="input" value={config.grade_cut.D} onChange={e => updateGradeCut('D', e.target.value)} />
        </div>
      </section>

      {/* ปุ่มควบคุม */}
      <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
        <button className="btn" onClick={saveConfig}>💾 Save Configuration</button>
        <button className="btn-ghost" onClick={toggleFreeze}>
          {config.frozen ? 'Unfreeze Round' : 'Freeze Round'}
        </button>
      </div>

      {config.frozen && (
        <p className="muted" style={{ marginTop: 8, color: '#dc2626' }}>
          รอบนี้ถูกล็อกไว้แล้ว — ไม่สามารถแก้ไขได้จนกว่าจะ unfreeze
        </p>
      )}
    </main>
  )
}
