'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

export default function Page(){
  // const [round,setRound]=useState('Mid-year 2025');
  // const [count,setCount]=useState(128);
  // function send(){ alert('สร้าง Evaluation + Scores และเตรียมแจ้งหัวหน้า'); }

   const { data: session, status } = useSession()

  const [rounds, setRounds] = useState([])
  const [schemas, setSchemas] = useState([])
  const [selectedRound, setSelectedRound] = useState('')
  const [selectedSchema, setSelectedSchema] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [departments, setDepartments] = useState([])
  const [maxScore, setMaxScore] = useState(5)
  const [loading, setLoading] = useState(false)

  // โหลดรอบประเมิน 
  useEffect(() => {
    async function loadRounds() {
      try {
        const res = await fetch('/api/evaluation?status=draft')
        const data = await res.json()
        if (data.ok) setRounds(data.data)
      } catch (err) {
        console.error('Load rounds error:', err)
      }
    }
    loadRounds()
  }, [])

  // โหลด schema 
  useEffect(() => {
    async function loadSchemas() {
      try {
        const res = await fetch('/api/grade?status=active')
        const data = await res.json()
        if (data.ok) setSchemas(data.data)
      } catch (err) {
        console.error('Load schemas error:', err)
      }
    }
    loadSchemas()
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
    if (!selectedRound || !selectedSchema || !departmentId)
      return alert('กรุณาเลือกข้อมูลให้ครบ')

    setLoading(true)
    try {
      const res = await fetch('/api/evaluation/create-evaluation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          round_id: Number(selectedRound),
          schema_id: Number(selectedSchema),
          department_id: Number(departmentId),
          max_score: Number(maxScore)
        })
      })
      const data = await res.json()
      if (!data.ok) throw new Error(data.message)
      alert(`สร้างใบประเมิน ${data.createdCount} ใบเรียบร้อย`)
    } catch (err) {
      alert('เกิดข้อผิดพลาด: ' + err.message)
    } finally {
      setLoading(false)
    }
  }



  return (
    // <div>
    //   <h2 style={{color:'#0f2f75'}}>Dispatch</h2>
    //   <div className="section">
    //     <div className="settings-grid">
    //       <input className="input" value={round} onChange={e=>setRound(e.target.value)} />
    //       <input className="input" type="number" value={count} onChange={e=>setCount(Number(e.target.value||0))} />
    //     </div>
    //     <p className="help">ตรวจซ้ำในรอบเดียวกันก่อนสร้าง</p>
    //     <button className="btn" onClick={send}>ส่งแบบประเมิน</button>
    //   </div>
    // </div>


      <div>
      <h2 style={{color:'#0f2f75'}}>Dispatch</h2>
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

              <label>แบบประเมิน (Schema):</label>
              <select
                className="input" 
                value={selectedSchema}
                onChange={e => setSelectedSchema(e.target.value)}
                style={{ width: '100%' }}
              >
                <option value="">-- เลือก Schema --</option>
                {schemas.map(s => (
                  <option key={s.schema_id} value={s.schema_id}>
                    {s.schema_name}
                  </option>
                ))}
              </select>

              <label>เลือกแผนก:</label>
              <select
                className="input" 
                value={departmentId}
                onChange={e => setDepartmentId(e.target.value)}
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
              <input
                className="input" 
                type="number"
                value={maxScore}
                onChange={e => setMaxScore(e.target.value)}
                style={{ width: '100%' }}
                min={1}
                step={0.5}
              />

          </div>
         <p className="help">ตรวจซ้ำในรอบเดียวกันก่อนสร้าง</p>
          <button  className="btn" onClick={send} disabled={loading}>
            {loading ? 'กำลังสร้าง...' : 'สร้างใบประเมิน'}
          </button>
        </div>
    </div>
  );
}
