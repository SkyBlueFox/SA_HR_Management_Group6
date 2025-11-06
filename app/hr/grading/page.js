'use client'
import { useState, useEffect } from 'react'
import { simulateGrades, getEvalRounds } from '../../services/grading.service'
import { useSession } from 'next-auth/react'


export default function Page() {
   const { data: session, status } = useSession()
  const [mode, setMode] = useState('fixed')
  const [rows, setRows] = useState([])
  const [rounds, setRounds] = useState([])
  const [selectedRound, setSelectedRound] = useState(null)
  const [loading, setLoading] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [showGrades, setShowGrades] = useState(false)

  async function loadRounds() {
  try {
    const data = await getEvalRounds()

    const activeRounds = (data || []).filter(r => r.status === 'active')

    setRounds(activeRounds)

    const active = activeRounds[0]
    if (active) {
      setSelectedRound(active.round_id)
      setMode(active.grading_mode || 'fixed')
    }
  } catch (err) {
    console.error('โหลด EvalRound ไม่สำเร็จ:', err)
  }
}


  async function loadEvaluations(round_id) {
    try {
      const res = await fetch(`/api/evaluation?round_id=${round_id}`, { cache: 'no-store' })
      const data = await res.json()
      if (data.ok && Array.isArray(data.data)) {
        const submitted = data.data.filter(r => r.status === 'calculated')
        const filtered = submitted.filter(r =>
          Number(r.subtotal_performance) > 0 &&
          Number(r.subtotal_behavior) > 0 &&
          Number(r.subtotal_attendance) > 0
        )
        setRows(filtered)
        setIsReady(filtered.length > 0)
      }
    } catch (err) {
      console.error('โหลดข้อมูลไม่สำเร็จ:', err)
    }
  }

  useEffect(() => {
    loadRounds()
  }, [])

  useEffect(() => {
    if (selectedRound) loadEvaluations(selectedRound)
  }, [selectedRound])






async function simulate() {
  if (!isReady) return alert('คะแนนพนักงานยังไม่ครบทุกคน')
  if (!rows.length) return alert('ยังไม่มีใบประเมินในรอบนี้')

  const selected = rounds.find(r => r.round_id === selectedRound)
  if (!selected) return alert('ไม่พบข้อมูลรอบที่เลือก')

  setLoading(true)
  try {
    const simulated = simulateGrades(rows, selected) 
    setRows(simulated)
    setShowGrades(true)
    alert(`จำลองผลแบบ ${selected.grading_mode?.toUpperCase() || 'FIXED'} สำเร็จ`)
  } catch (err) {
    console.error('simulate error:', err)
    alert('เกิดข้อผิดพลาด: ' + err.message)
  } finally {
    setLoading(false)
  }
}




async function finalize() {
  if (!isReady) return alert('คะแนนพนักงานยังไม่ครบทุกคน')
  if (!showGrades) return alert('กรุณาจำลองผลก่อนตัดเกรดจริง')
  if (!confirm(`ยืนยันตัดเกรดจริงแบบ ${mode.toUpperCase()} หรือไม่?`)) return
  if (!session?.user?.id) return alert('ไม่พบ session ผู้ใช้')

  setLoading(true)
  try {
    const payload = {
      mode,
      user_id: session.user.id,
      results: rows.map(r => ({
        employee_id: r.employee_id,
        total_score: r.total_score,
        grade: r.grade
      }))
    }

    const res = await fetch('/api/evaluation/finalize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const data = await res.json()
    if (!data.ok) throw new Error(data.message)

    alert('ตัดเกรดสำเร็จและบันทึก snapshot แล้ว')
  } catch (err) {
    console.error('finalize error:', err)
    alert('เกิดข้อผิดพลาด: ' + err.message)
  } finally {
    setLoading(false)
  }
}




  // async function finalize() {
  //   if (!isReady) return alert('คะแนนพนักงานยังไม่ครบทุกคน')
  //   if (!showGrades) return alert('กรุณาจำลองผลก่อนตัดเกรดจริง')
  //   if (!confirm(`ยืนยันตัดเกรดจริงแบบ ${mode.toUpperCase()} หรือไม่?`)) return
  //   setLoading(true)
  //   try {
  //     const res = await fetch('/api/evaluation/finalize', {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({ mode })
  //     })
  //     const data = await res.json()
  //     if (!data.ok) throw new Error(data.message)
  //     alert('ตัดเกรดสำเร็จและบันทึก snapshot แล้ว')
  //   } catch (err) {
  //     alert('เกิดข้อผิดพลาด: ' + err.message)
  //   } finally {
  //     setLoading(false)
  //   }
  // }

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Grading</h2>

      <div className="section">
        <label>เลือกรอบการประเมิน:</label>
        <select
          value={selectedRound ?? ''}
          onChange={(e) => setSelectedRound(Number(e.target.value))}
          style={{ marginLeft: 8 }}
        >
          <option value="">-- เลือกรอบ --</option>
          {rounds.map(r => (
            <option key={r.round_id} value={r.round_id}>
              {r.round_name} ({r.status})
            </option>
          ))}
        </select>
      </div>

      {selectedRound && (
        <>
          <div className="section">
            <div className="radio">
              <label><input type="radio" checked={mode === 'fixed'} onChange={() => setMode('fixed')} /> Fixed</label>
              <label><input type="radio" checked={mode === 'curve'} onChange={() => setMode('curve')} /> Curve</label>
            </div>

            <div className="row" style={{ gap: 8, marginTop: 8 }}>
              <button className="btn-ghost" onClick={simulate} disabled={loading || !isReady}>
                {loading ? 'กำลังจำลอง...' : 'จำลองผล'}
              </button>
              <button className="btn" onClick={finalize} disabled={loading || !isReady}>
                {loading ? 'กำลังบันทึก...' : 'ยืนยันตัดเกรด'}
              </button>
            </div>

            {!isReady && <p className="muted" style={{ marginTop: 8 }}>* คะแนนพนักงานยังไม่ครบทุกช่อง</p>}
          </div>

          <div className="table-card" style={{ marginTop: 16 }}>
            <div className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
              <strong>พนักงาน</strong><strong>Subtotal</strong><strong>Total</strong><strong>Grade</strong>
            </div>

            {rows.length === 0
              ? <div className="muted" style={{ padding: 8 }}>ไม่มีข้อมูลใบประเมินในรอบนี้</div>
              : rows.map((r, i) => (
                  <div key={i} className="pill" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                    <div>{r.employee_name}</div>
                    <div>
                      Perf {r.subtotal_performance ?? 0} • Beh {r.subtotal_behavior ?? 0} • Att {r.subtotal_attendance ?? 0}
                    </div>
                    <div>{(Number(r.subtotal_performance) + Number(r.subtotal_behavior) + Number(r.subtotal_attendance)).toFixed(2)}</div>
                    <div>{showGrades ? (r.grade ?? '-') : '-'}</div>
                  </div>
                ))}
          </div>
        </>
      )}
    </div>
  )
}
