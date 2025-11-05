'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function RoundPage(){
  const { data: session, status } = useSession()


  const [round_name, setName] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [description, setDescription] = useState('')

  const [user, setUser] = useState(null)
  const [mini,setMini]=useState(false);
  const [round, setRound] = useState([]);

  const router = useRouter()

  useEffect(() => {
    const loadRounds = async () => {
      try {
        const res = await fetch(`/api/evaluation/rounds`)
        const { data } = await res.json()
        setRound(Array.isArray(data) ? data : [])
        
      } catch (err) {
        console.error('rounds fetch error:', err);
        setRound([]);
      }
    }
    loadRounds()
  }, [session, status]);






 function start(e) {
    e.preventDefault()

    if (!round_name || !startDate || !endDate) {
      alert('กรอกข้อมูลให้ครบ')
      return
    }

    const duplicate = round.some(
      r => r.round_name.trim().toLowerCase() === round_name.trim().toLowerCase()
    )
    if (duplicate) {
      alert('ชื่อรอบนี้มีอยู่แล้ว')
      return
    }

    //อีก 2 เดือนถัดจาก start_date
    let mini_date = ''
    if (mini && startDate) {
      const d = new Date(startDate)
      d.setMonth(d.getMonth() + 2)
      mini_date = d.toISOString().slice(0, 10)
    }


    const params = new URLSearchParams({
      round_name,
      start_date: startDate,
      end_date: endDate,
      description,
      mini: mini ? 'true' : 'false',
      mini_date 
    })

    router.push(`/hr/rounds/setting?${params.toString()}`)
  }


  if (status === 'loading') return 
  if (!session?.user?.id) return  

  return (
    <div>
      <h2 style={{color:'#0f2f75'}}>Rounds</h2>
      <form className="section" onSubmit={start}>
        <div className="settings-grid">
          <input className="input"  placeholder="ชื่อรอบ (เช่น Mid-year 2025)" value={round_name} onChange={e => setName(e.target.value)} />
          <input className="input"  type="date" value={startDate} onChange={e => setStartDate(e.target.value)}/>
          <input className="input" type="date" value={endDate} onChange={e => setEndDate(e.target.value)}/>
          <input className="input" placeholder="คำอธิบาย"  value={description} onChange={e => setDescription(e.target.value)}/>
        </div>
        <label className="row" style={{marginTop:8}}>
          <input type="checkbox" checked={mini} onChange={e=>setMini(e.target.checked)} />
          <span>เปิด mini-review ทุก 2 เดือน</span>
        </label>
        <button className="btn" style={{marginTop:8}}>ตั้งค่ารอบประเมิน</button>
      </form>

      <div className="table-card">
        <div className="pill" style={{gridTemplateColumns:'2fr 1fr 1fr 1fr'}}>
          <strong>ชื่อรอบ</strong><strong>ช่วงเวลา</strong><strong>สถานะ</strong><strong>การตั้งค่า</strong>
        </div>

        {/* <div className="pill" style={{gridTemplateColumns:'2fr 1fr 1fr 1fr'}}>
          <div>Mid-year 2025</div><div>01/06–30/06</div><div>draft</div><div><a className="btn" href="/hr/criteria">กำหนดเกณฑ์</a></div>
        </div> */}

        {round.map((r, i) => (
          <div
            key={r.user_id ?? i}
            className="pill" style={{gridTemplateColumns:'2fr 1fr 1fr 1fr'}}
          >
            <div>{r.round_name || '-'}</div>
            <div>
                {r.start_date && r.end_date
                  ? `${r.start_date.split('T')[0]} ถึง ${r.end_date.split('T')[0]}`
                  : '-'}
              </div>

            <div>{r.status || '-'}</div>
            {/* <div><a className="btn" href={`/hr/criteria/${r.round_id}`}>กำหนดเกณฑ์</a></div> */}
            <div><a className="btn" href={`/hr/criteria/`}>กำหนดเกณฑ์คะแนน</a></div>
          </div>
        ))}

      </div>
    </div>
  );
}
