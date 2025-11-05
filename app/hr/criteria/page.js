// 'use client';
// import { useState } from 'react';
// import { useSession } from 'next-auth/react'

// export default function Page(){
//   // const { data: session, status } = useSession()

//   // const [rows,setRows]=useState([{name:'Performance',weight:60},{name:'Behavior',weight:40}]);
//   // const total = rows.reduce((s,r)=>s+Number(r.weight||0),0);



//   // if (status === 'loading') return 
//   // if (!session?.user?.id) return  
  
//   // function save(){ if(total!==100) return alert('น้ำหนักรวมต้อง = 100%'); alert('บันทึกชุดเกณฑ์และผูกกับรอบ'); }



//   const { data: session, status } = useSession()
//   const [schemaName, setSchemaName] = useState('')
//   const [description, setDescription] = useState('')
//   const [rows, setRows] = useState([
//     { name: 'Performance', weight: 60 },
//     { name: 'Behavior', weight: 40 },
//     { name: 'Attendance', weight: 40 }
//   ])

//   const total = rows.reduce((s, r) => s + Number(r.weight || 0), 0)

//   if (status === 'loading') return null
//   if (!session?.user?.id) return <p>กรุณาเข้าสู่ระบบก่อน</p>

//   function addRow() {
//     setRows([...rows, { name: '', weight: 0 }])
//   }

//   function removeRow(i) {
//     const next = [...rows]
//     next.splice(i, 1)
//     setRows(next)
//   }

//   async function save() {
//     if (total !== 100) return alert('น้ำหนักรวมต้อง = 100%')

//     try {
//       const res = await fetch('/api/grade-schema', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           schema_name: schemaName,
//           description,
//           version: 'v1',
//           items: rows.map(r => ({
//             item_name: r.name,
//             weight: Number(r.weight)
//           }))
//         })

    

//       })
//       const data = await res.json()
//       if (!data.ok) throw new Error(data.message)
//       alert('บันทึกชุดเกณฑ์สำเร็จ')
//       console.log('Created schema:', data.data)
//     } catch (err) {
//       alert('เกิดข้อผิดพลาด: ' + err.message)
//     }
//   }


//   return (
//     // <div>
//     //   <h2 style={{color:'#0f2f75'}}>Criteria</h2>
//     //   <div className="table-card">
//     //     <div className="pill" style={{gridTemplateColumns:'2fr 1fr 120px'}}>
//     //       <strong>หัวข้อ</strong><strong>น้ำหนัก (%)</strong><span/>
//     //     </div>
//     //     {rows.map((r,i)=>(
//     //       <div key={i} className="pill" style={{gridTemplateColumns:'2fr 1fr 120px'}}>
//     //         <input className="input" value={r.name} onChange={e=>setRows(x=>x.map((y,j)=>j===i?{...y,name:e.target.value}:y))}/>
//     //         <input className="input" type="number" value={r.weight} onChange={e=>setRows(x=>x.map((y,j)=>j===i?{...y,weight:e.target.value}:y))}/>
//     //         <button className="btn-ghost" onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))}>ลบ</button>
//     //       </div>
//     //     ))}
//     //     <div className="row" style={{justifyContent:'space-between'}}>
//     //       <span className="muted">รวม: {total}%</span>
//     //       <div>
//     //         <button className="btn-ghost" onClick={()=>setRows(x=>[...x,{name:'',weight:0}])}>เพิ่มหัวข้อ</button>
//     //         <button className="btn" onClick={save}>บันทึก</button>
//     //       </div>
//     //     </div>
//     //   </div>
//     // </div>


  
//  <div>
//   <h2 style={{color:'#0f2f75'}}>Criteria</h2>
//       <label>ชื่อแบบประเมิน</label>
//       <input
//         value={schemaName}
//         onChange={e => setSchemaName(e.target.value)}
//         className="input"
//       />

//       <label>คำอธิบาย</label>
//       <input
//         value={description}
//         onChange={e => setDescription(e.target.value)}
//         className="input"
//       />

//     <div className="table-card" style={{ marginTop: '10px' }}>
//       <div className="pill" style={{gridTemplateColumns:'2fr 1fr 120px'}}>
//         <strong>หัวข้อ</strong><strong>น้ำหนัก (%)</strong><span/>
//       </div>
//       {rows.map((r,i)=>(
//        <div key={i} className="pill" style={{gridTemplateColumns:'2fr 1fr 120px'}}>
//           <input
//             className="input"
//             placeholder="หัวข้อ"
//             value={r.name}
//             onChange={e => {
//               const next = [...rows]
//               next[i].name = e.target.value
//               setRows(next)
//             }}
//           />
//           <input
//             className="input"
//             type="number"
//             placeholder="น้ำหนัก (%)"
//             value={r.weight}
//             onChange={e => {
//               const next = [...rows]
//               next[i].weight = e.target.value
//               setRows(next)
//             }}
//           />
//           <button className="btn-ghost" onClick={() => removeRow(i)}>ลบ</button>
//         </div>
//       ))}
//       <div className="row" style={{justifyContent:'space-between'}}>
//             <span className="muted">รวม: {total}%</span>
//             <div>
//               <button className="btn-ghost"onClick={addRow}>+ เพิ่มหัวข้อ</button>
//               <button className="btn" onClick={save}>บันทึก</button>
//             </div>
//       </div>
//     </div>
//   </div>
  


//   );
// }




'use client'
import { useState } from 'react'
import { useSession } from 'next-auth/react'

export default function Page() {
  const { data: session, status } = useSession()
  const [rows, setRows] = useState([
    { name: 'Performance', weight: 40 },
    { name: 'Behavior', weight: 40 },
    { name: 'Attendance', weight: 20 }
  ])

  const total = rows.reduce((s, r) => s + Number(r.weight || 0), 0)

  if (status === 'loading') return null
  if (!session?.user?.id) return <p>กรุณาเข้าสู่ระบบก่อน</p>

  async function save() {
    if (total !== 100) return alert('น้ำหนักรวมต้อง = 100%')

    try {
      const res = await fetch('/api/grade-schema', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          version: 'v1',
          items: rows.map(r => ({
            item_name: r.name,
            weight: Number(r.weight)
          }))
        })
      })
      const data = await res.json()
      if (!data.ok) throw new Error(data.message)
      alert('บันทึกชุดเกณฑ์สำเร็จ')
      console.log('Created schema:', data.data)
    } catch (err) {
      alert('เกิดข้อผิดพลาด: ' + err.message)
    }
  }

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Criteria</h2>

      <div className="table-card" style={{ marginTop: '10px' }}>
        <div className="pill" style={{ gridTemplateColumns: '2fr 1fr' }}>
          <strong>หัวข้อ</strong>
          <strong>น้ำหนัก (%)</strong>
        </div>

        {rows.map((r, i) => (
          <div
            key={i}
            className="pill"
            style={{ gridTemplateColumns: '2fr 1fr' }}
          >
            {/* <input className="input" readOnly value={r.name} /> */}
            <span className="input">{r.name}</span>
            <input
              className="input"
              type="number"
              value={r.weight}
              onChange={e => {
                const next = [...rows]
                next[i].weight = e.target.value
                setRows(next)
              }}
            />
          </div>
        ))}

        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="muted">รวม: {total}%</span>
          <button className="btn" onClick={save}>
            บันทึก
          </button>
        </div>
      </div>
    </div>
  )
}
