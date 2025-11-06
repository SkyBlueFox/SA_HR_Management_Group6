'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { addAuditLog } from '../../../services/auditLog.service'


function Score({ title, value, onChange, hints }) {
  return (
    <div className="section">
      <h3>{title}</h3>
      <div className="rate">
        {Array.from({ length: 5 }, (_, i) => i + 1).map(v => (
          <span key={v}>
            <input
              id={`${title}-${v}`}
              type="radio"
              name={title}
              checked={value === v}
              onChange={() => onChange(v)}
            />
            <label htmlFor={`${title}-${v}`}>{v}</label>
          </span>
        ))}
      </div>
      <p className="help" style={{ marginTop: 6 }}>
        หมวด: {hints.join(' • ')}
      </p>
    </div>
  )
}

export default function ReviewPage() {
  const { evaluation_id } = useParams()
  const router = useRouter()
  const [info, setInfo] = useState(null)
  const [form, setForm] = useState({
    behavior: 0,
    performance: 0,
    attendance: 0,
    comment: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
  async function load() {
    const res = await fetch(`/api/evaluation/${evaluation_id}`)
    const data = await res.json()

    if (data.ok && data.data?.data?.evaluation) {
      const e = data.data.data.evaluation
      const s = data.data.data.scores || []

      setInfo(e)
      setForm(prev => ({
        ...prev,
        behavior: Number(s.find(x => x.item_name === 'Behavior')?.score_value) || prev.behavior,
        performance: Number(s.find(x => x.item_name === 'Performance')?.score_value) || prev.performance,
        attendance: Number(s.find(x => x.item_name === 'Attendance')?.score_value) || prev.attendance,
        comment: e.comment ?? prev.comment
      }))
    }
  }
  load()
}, [evaluation_id])


  function setField(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function calcAttendance() {
    if (!info?.employee_id) return alert('ไม่พบรหัสพนักงาน')
    setLoading(true)
    try {
      const res = await fetch(`/api/evaluation/scores/attendance?employee_id=${info.employee_id}`)
      const data = await res.json()

      const arr = data.data?.data || []   
      if (!data.ok || !arr[0]) throw new Error('ไม่พบข้อมูลการเข้างาน')

      const rate = Number(arr[0].attendance_rate) || 0
      const score = Math.round((rate / 100) * 5 * 100) / 100
      setForm(prev => ({ ...prev, attendance: score }))
    } catch (err) {
      alert('ดึงข้อมูลล้มเหลว: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  async function submit(e) {
    e.preventDefault()
    const scores = [
      { item_id: 1, score_value: form.behavior },
      { item_id: 2, score_value: form.performance },
      { item_id: 3, score_value: form.attendance }
    ]

    const body = { evaluation_id, scores, comment: form.comment }

    const res = await fetch('/api/evaluation/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    const data = await res.json()
    alert(data.message || (data.ok ? 'บันทึกเรียบร้อย' : 'ผิดพลาด'))
    if (data.ok) {
        try {
          await addAuditLog({
            entity: 'Evaluation',
            action: 'update_score',
            actor: info?.evaluator_name || 'unknown',
            before_state: info,
            after_state: form,
            updated_id: info?.evaluator_id || 0
          })
        } catch (err) {
          console.error('เพิ่ม AuditLog ล้มเหลว:', err)
        }
          
          router.push('/manager/reviews')
        }
}

  return (
    <form className="settings" onSubmit={submit} style={{ maxWidth: 720 }}>
      <div className="section">
        <h3>ประเมิน: {info?.employee_name || '-'}</h3>
        <p className="muted">รอบ: {info?.round_name || '-'}</p>
      </div>

      <Score
        title="Behavior"
        value={form.behavior}
        onChange={v => setField('behavior', v)}
        hints={['สื่อสาร', 'ร่วมมือ', 'วินัย']}
      />

      <Score
        title="Performance"
        value={form.performance}
        onChange={v => setField('performance', v)}
        hints={['คุณภาพ', 'ปริมาณ', 'ตรงเวลา']}
      />

      <div className="section">
        <h3>Attendance</h3>
        <p>คะแนนจากเปอร์เซ็นต์การมาทำงาน</p>
        <div className="row" style={{ alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn"
            disabled={loading}
            onClick={calcAttendance}
          >
            {loading ? 'กำลังคำนวณ...' : 'คำนวณอัตโนมัติ'}
          </button>
          <span style={{ fontWeight: 600 }}>
            คะแนน: {form.attendance || 0} / 5
          </span>
        </div>
      </div>

      {/* ช่องคอมเมนต์ใหม่ */}
      <div className="section">
        <h3>Comment</h3>
        <textarea
          className="input"
          rows={3}
          placeholder="ความคิดเห็นเพิ่มเติม..."
          value={form.comment}
          onChange={e => setField('comment', e.target.value)}
          style={{ width: '100%' }}
        />
      </div>

      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn-ghost" onClick={() => router.push('/manager/reviews')}>
          ยกเลิก
        </button>
        <button type="submit" className="btn">
          บันทึก
        </button>
      </div>
    </form>
  )
}
