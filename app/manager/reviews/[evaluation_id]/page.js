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

export default function ReviewPage() {
  const { evaluation_id } = useParams()
  const router = useRouter()
  const [info, setInfo] = useState(null)
  const [scores, setScores] = useState([])

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/evaluation/${evaluation_id}`)
      const data = await res.json()
      if (data.ok) {
        setInfo(data.data.evaluation)
        setScores(data.data.scores)
      }
    }
    load()
  }, [evaluation_id])

  function updateScore(item_id, field, value) {
    setScores(prev =>
      prev.map(s =>
        s.item_id === item_id ? { ...s, [field]: value } : s
      )
    )
  }

  async function submit(e) {
    e.preventDefault()
    const res = await fetch('/api/evaluation/update-score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ evaluation_id, scores })
    })
    const data = await res.json()
    alert(data.message || (data.ok ? 'บันทึกเรียบร้อย' : 'ผิดพลาด'))
    if (data.ok) router.push('/manager/reviews')
  }

  if (!info) return <p>กำลังโหลด...</p>

  return (
    <form className="settings" onSubmit={submit} style={{ maxWidth: 720 }}>
      <div className="section">
        <h3>ประเมิน: {info.employee_name}</h3>
        <p className="muted">
          รอบ: {info.round_name}
        </p>
        <p className="muted">
          {`ให้คะแนนชัดเจน กดปุ่มสีน้ำเงินคือคะแนนที่เลือก`}
        </p>

      </div>

      {scores.map(s => (
        <div key={s.item_id} className="section">
          <h3>{s.item_name}</h3>
          <div className="rate">
             {Array.from({ length: s.max_score }, (_, i) => i + 1).map(v => (
              <span key={v}>
                <input
                  id={`score-${s.item_id}-${v}`}
                  type="radio"
                  name={`item-${s.item_id}`}
                  checked={Number(s.score_value) === v}
                  onChange={() => updateScore(s.item_id, 'score_value', parseFloat(v))}
                />
                <label htmlFor={`score-${s.item_id}-${v}`}>{v}</label>
              </span>
            ))}
          </div>
          <p className="help" style={{ marginTop: 6 }}>
            น้ำหนัก: {s.weight}% • คะแนนเต็ม: {s.max_score}
          </p>
          <textarea
            className="input"
            rows={2}
            placeholder="ความคิดเห็นเพิ่มเติม"
            value={s.comment || ''}
            onChange={e =>
              updateScore(s.item_id, 'comment', e.target.value)
            }
          />
        </div>
      ))}

      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => router.push('/manager/reviews')}
        >
          ยกเลิก
        </button>
        <button type="submit" className="btn">
          บันทึก
        </button>
      </div>
    </form>
  )
}

