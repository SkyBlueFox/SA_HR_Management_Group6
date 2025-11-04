// 'use client';
// import { useState } from 'react';
// import { useParams, useRouter } from 'next/navigation';

// export default function Page() {
//   const { empId } = useParams();
//   const router = useRouter();
//   const [form, setForm] = useState({ behavior:3, performance:3, comment:'' });
//   const set = (k, v) => setForm(s => ({ ...s, [k]: v }));

//   function submit(e){
//     e.preventDefault();
//     alert('บันทึกการประเมินแล้ว');
//     router.push('/manager/reviews');
//   }

//   return (
//     <form className="settings" onSubmit={submit} style={{maxWidth:720}}>
//       <div className="section"><h3>ประเมิน: {empId}</h3>
//         <p className="muted">ให้คะแนน 1–5 ชัดเจน กดปุ่มสีน้ำเงินคือคะแนนที่เลือก</p></div>

//       <Score title="Behavior" value={form.behavior} onChange={v=>set('behavior',v)}
//              hints={['สื่อสาร','ร่วมมือ','วินัย']} />

//       <Score title="Performance" value={form.performance} onChange={v=>set('performance',v)}
//              hints={['คุณภาพ','ปริมาณ','ตรงเวลา']} />

//       <div className="section">
//         <h3>ข้อคิดเห็น</h3>
//         <textarea className="input" rows={4} placeholder="ข้อเสนอแนะสั้นๆ"
//                   value={form.comment} onChange={e=>set('comment',e.target.value)} />
//       </div>

//       <div className="row" style={{justifyContent:'flex-end'}}>
//         <button type="button" className="btn-ghost" onClick={()=>router.push('/manager/reviews')}>ยกเลิก</button>
//         <button type="submit" className="btn">บันทึก</button>
//       </div>
//     </form>
//   );
// }

// function Score({ title, value, onChange, hints=[] }){
//   return (
//     <div className="section">
//       <h3>{title}</h3>
//       <div className="rate">
//         {[1,2,3,4,5].map(v=>(
//           <span key={v}>
//             <input id={`${title}-${v}`} type="radio" name={title} checked={value===v} onChange={()=>onChange(v)} />
//             <label htmlFor={`${title}-${v}`}>{v}</label>
//           </span>
//         ))}
//       </div>
//       {hints.length>0 && <p className="help" style={{marginTop:6}}>องค์ประกอบ: {hints.join(' • ')}</p>}
//     </div>
//   );
// }




'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'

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
  const [form, setForm] = useState({ behavior: 0, performance: 0, attendance: 0 })
  const [loading, setLoading] = useState(false)

 useEffect(() => {
    async function load() {
      const res = await fetch(`/api/evaluation/${evaluation_id}`)
      const data = await res.json()

      if (data.ok && data.data?.data?.evaluation) {
        const e = data.data.data.evaluation
        const s = data.data.data.scores || []

        setInfo(e)
        setForm({
          behavior: Number(s.find(x => x.item_name === 'Behavior')?.score_value) || 0,
          performance: Number(s.find(x => x.item_name === 'Performance')?.score_value) || 0,
          attendance: Number(s.find(x => x.item_name === 'Attendance')?.score_value) || 0
        })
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

      const arr = data.data?.data || []   // <<— ดึงชั้นในให้ถูก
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

    const res = await fetch('/api/evaluation/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ evaluation_id, scores })
    })
    const data = await res.json()
    alert(data.message || (data.ok ? 'บันทึกเรียบร้อย' : 'ผิดพลาด'))
    if (data.ok) router.push('/manager/reviews')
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

