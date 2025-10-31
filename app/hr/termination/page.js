// 'use client';
// export default function Page(){
//   function submit(e){ e.preventDefault(); alert('ปิดสถานะพนักงาน + แจ้งผู้เกี่ยวข้อง'); }
//   return (
//     <div>
//       <h2 style={{color:'#0f2f75'}}>Termination</h2>
//       <form className="section" onSubmit={submit}>
//         <div className="settings-grid">
//           <input className="input" placeholder="Employee ID"/>
//           <input className="input" placeholder="เหตุผล"/>
//           <input className="input" type="date" />
//         </div>
//         <button className="btn" style={{marginTop:8}}>ยกเลิกสัญญา</button>
//       </form>
//       <p className="help">อนุมัติตามนโยบายก่อนดำเนินการจริง</p>
//     </div>
//   );
// }







'use client'
import { useState } from 'react'

export default function Page() {
  const [employeeId, setEmployeeId] = useState('')
  const [reason, setReason] = useState('')
  const [terminatedDate, setTerminatedDate] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (!employeeId || !reason || !terminatedDate) {
      alert('กรอกข้อมูลให้ครบ')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/employees/terminate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: Number(employeeId),
          reason,
          terminated_date: terminatedDate,
        }),
      })

      const data = await res.json()
      if (!data.ok) throw new Error(data.message || 'เกิดข้อผิดพลาด')

      alert('✅ ' + data.message)
      setEmployeeId('')
      setReason('')
      setTerminatedDate('')
    } catch (err) {
      alert('❌ ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Termination</h2>
      <form className="section" onSubmit={submit}>
        <div className="settings-grid">
          <input
            className="input"
            placeholder="Employee ID"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
          />
          <input
            className="input"
            placeholder="เหตุผล"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <input
            className="input"
            type="date"
            value={terminatedDate}
            onChange={(e) => setTerminatedDate(e.target.value)}
          />
        </div>
        <button className="btn" style={{ marginTop: 8 }} disabled={loading}>
          {loading ? 'กำลังบันทึก...' : 'ยกเลิกสัญญา'}
        </button>
      </form>
      <p className="help">อนุมัติตามนโยบายก่อนดำเนินการจริง</p>
    </div>
  )
}
