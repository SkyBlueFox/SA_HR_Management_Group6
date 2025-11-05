'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { addNotification } from '../../services/notification.service'

export default function Page() {
  const { data: session, status } = useSession()
  const [rounds, setRounds] = useState([])
  const [selectedRound, setSelectedRound] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [departments, setDepartments] = useState([])
  const [maxScore, setMaxScore] = useState(5)
  const [loading, setLoading] = useState(false)

  const [allDepartments, setAllDepartments] = useState(false) 
  // โหลดรอบการประเมิน
  useEffect(() => {
    async function loadRounds() {
      try {
        const res = await fetch('/api/evaluation/rounds?status=draft')
        const data = await res.json()
        if (data.ok) setRounds(data.data)
      } catch (err) {
        console.error('Load rounds error:', err)
      }
    }
    loadRounds()
  }, [])

  // โหลดแผนก
  useEffect(() => {
    async function loadDepts() {
      try {
        const res = await fetch('/api/departments')
        const data = await res.json()
        if (data.ok) setDepartments(data.data)
      } catch (err) {
        console.error('Load departments error:', err)
      }
    }
    loadDepts()
  }, [])

  if (status === 'loading') return null
  if (!session?.user?.id) return <p>กรุณาเข้าสู่ระบบก่อน</p>

  async function send() {
    if (!selectedRound) return alert('กรุณาเลือกรอบ')
    if (departments.length === 0) return alert('ยังไม่มีข้อมูลแผนกในระบบ กรุณาเพิ่มแผนกก่อน')
    if (!allDepartments && !departmentId)
      return alert('กรุณาเลือกแผนกหรือเลือกสร้างทุกแผนก')

    setLoading(true)
    try {
      const res = await fetch('/api/evaluation/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          round_id: Number(selectedRound),
          department_id: Number(departmentId),
          schema_id: 1,
          max_score: Number(maxScore),
          all_departments: allDepartments,
        })
      })

      const data = await res.json()
      if (!data.ok) throw new Error(data.message)


      try {
          await addNotification({
            round_id: data.round_id,
            recipients: 'lead',
            event: 'sent_evaluation',
            channel: 'system',
          })
        } catch (err) {
          console.error('เพิ่มแจ้งเตือนล้มเหลว', err)
        }  

        
      alert(`สร้างใบประเมิน ${data.createdCount} ใบเรียบร้อย`)
    } catch (err) {
      alert('เกิดข้อผิดพลาด: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Dispatch</h2>
      <div className="section">
        <div className="settings-grid">
          <label>รอบการประเมิน:</label>
          <select
            className="input"
            value={selectedRound}
            onChange={e => setSelectedRound(e.target.value)}
            style={{ width: '100%' }}
          >
            <option value="">-- เลือกรอบ --</option>
            {rounds.map(r => (
              <option key={r.round_id} value={r.round_id}>
                {r.round_name}
              </option>
            ))}
          </select>

          <label>เลือกแผนก:</label>
          <select
            className="input"
            value={departmentId}
            onChange={e => setDepartmentId(e.target.value)}
            disabled={allDepartments}
            style={{ width: '100%' }}
          >
            <option value="">-- เลือกแผนก --</option>
            {departments.map(d => (
              <option key={d.department_id} value={d.department_id}>
                {d.department_name}
              </option>
            ))}
          </select>

          <label>คะแนนเต็ม (Max Score):</label>
           <label>
            <input
              type="checkbox"
              checked={allDepartments}
              onChange={e => setAllDepartments(e.target.checked)}
            />{' '}
            สร้างใบประเมินสำหรับทุกแผนก
          </label>

          <input
            className="input"
            type="number"
            value={maxScore}
            disabled
            style={{ width: '100%' }}
            min={1}
            step={0.5}
          />

        </div>

        <p className="help">ตรวจซ้ำในรอบเดียวกันก่อนสร้าง</p>
        <button className="btn" onClick={send} disabled={loading}>
          {loading ? 'กำลังสร้าง...' : 'สร้างใบประเมิน'}
        </button>
      </div>
    </div>
  )
}
