'use client'
import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { addNotification } from '../../../services/notification.service'


export default function Page() {
  const params = useSearchParams()
  const router = useRouter()

  const round_name = params.get('round_name')
  const start_date = params.get('start_date')
  const end_date = params.get('end_date')
  const description = params.get('description')
  const miniDate = params.get('mini_date')

  const [config, setConfig] = useState({
    deadline: '',
    grace: 0,
    grading_mode: 'fixed',
    grade_cut: { A: 4.5, B: 4.0, C: 3.0, D: 2.0 },
    frozen: false
  })

  useEffect(() => {
    if (!round_name) router.replace('/hr/rounds')
  }, [round_name, router])

  function updateGradeCut(k, v) {
    setConfig(s => ({ ...s, grade_cut: { ...s.grade_cut, [k]: Number(v) } }))
  }

  async function save() {
    if (!config.deadline) return alert('กรุณากำหนด Deadline ก่อน')
    if (config.grace < 0) return alert('Grace Period ต้องเป็นเลขบวกเท่านั้น')

    for (const [k, v] of Object.entries(config.grade_cut)) {
      if (v < 0) return alert(`เกณฑ์ตัดเกรด ${k} ต้องเป็นเลขบวกเท่านั้น`)
    }

    const body = {
      round_name,
      start_date,
      end_date,
      description,
      deadline: config.deadline,
      grace: config.grace,
      grading_mode: config.grading_mode,
      params: JSON.stringify({
        grade_cut: config.grade_cut,
        mini_schedule: miniDate ? [miniDate] : [],
      }),
      status: 'draft',
    }

    try {
      const res = await fetch('/api/evaluation/rounds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!data.ok) return alert('บันทึกล้มเหลว')

      try {
        const hasMini = miniDate && miniDate.trim() !== ''

        await addNotification({
          round_id: data.round_id,
          recipients: 'lead,employee',
          event: hasMini ? 'mini_review_start' : 'round_start',
          channel: 'system',
        })
      } catch (err) {
        console.error('เพิ่มแจ้งเตือนล้มเหลว', err)
      }


      alert(hasMini ? 'สร้างรอบและเปิด Mini Review แล้ว' : 'สร้างรอบและบันทึกการตั้งค่าเรียบร้อย')
      router.push('/hr/rounds')
    } catch (err) {
      console.error('Save error:', err)
      alert('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้')
    }
  }

  return (
    <main className="content" style={{ maxWidth: 960, margin: '0 auto' }}>
      <h2 style={{ color: '#0f2f75' }}>ตั้งค่ารอบประเมินใหม่</h2>

      <section className="section" style={{ background: '#f9fafb' }}>
        <h3>📘 ข้อมูลรอบ</h3>
        <div className="settings-grid">
          <label>ชื่อรอบ</label>
          <input className="input" value={round_name || ''} readOnly />
          <label>เริ่ม</label>
          <input type="date" className="input" value={start_date || ''} readOnly />
          <label>สิ้นสุด</label>
          <input type="date" className="input" value={end_date || ''} readOnly />
          <label>คำอธิบาย</label>
          <input className="input" value={description || ''} readOnly />
        </div>
      </section>

      <section className="section" style={{ background: '#fff' }}>
        <h3>📅 กำหนดเวลา</h3>
        <div className="settings-grid">
          <label>Deadline</label>
          <input
            type="date"
            className="input"
            value={config.deadline}
            onChange={e => setConfig(s => ({ ...s, deadline: e.target.value }))}
          />
          <label>Grace Period (วัน)</label>
          <input
            type="number"
            className="input"
            min="0"  
            value={config.grace}
            onChange={e => setConfig(s => ({ ...s,  grace: Number(e.target.value) }))}
          />
        </div>
      </section>

      <section className="section" style={{ background: '#f9fafb' }}>
        <h3>🎓 โหมดการตัดเกรด</h3>
        <select
          className="input"
          value={config.grading_mode}
          onChange={e => setConfig(s => ({ ...s, grading_mode: e.target.value }))}
        >
          <option value="fixed">Fixed</option>
          <option value="curve">Curve</option>

        </select>
      </section>

      <section className="section" style={{ background: '#fff' }}>
        <h3>🎯 เกณฑ์ตัดเกรด</h3>
        <div className="settings-grid">
          {Object.keys(config.grade_cut).map(k => (
            <div key={k} style={{ display: 'contents' }}>
              <label>{k} ≥</label>
              <input
                type="number"
                className="input"
                min="0"  
                value={config.grade_cut[k]}
                onChange={e => updateGradeCut(k, Number(e.target.value))}
              />
            </div>
          ))}
        </div>
      </section>

      <button className="btn" onClick={save} style={{ marginTop: 20 }}>
        บันทึกและสร้างรอบ
      </button>
    </main>
  )
}
