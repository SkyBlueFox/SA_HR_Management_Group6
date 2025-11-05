'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { getUsers } from '../../services/user.service'

export default function EmployeesPage() {
  const [q, setQ] = useState('')
  const [data, setData] = useState([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [unauth, setUnauth] = useState(false)
  const router = useRouter()
  const { data: session, status } = useSession()
  const limit = 50

  useEffect(() => {
    const loadEmployeeData = async () => {
      try {
        const role = session?.user?.role
        if (!role || role.toLowerCase() !== 'hr') {
          setUnauth(true)
          return
        }

        const employees = await getUsers({ role: 'employee', page, limit })
        const activeOnly = Array.isArray(employees)
          ? employees.filter(emp => {
              const s = emp.status?.toLowerCase()
              return s === 'active' || s === 'pending'
            })
          : []

        setData(activeOnly)
        setTotal(page * limit + (activeOnly.length === limit ? 1 : 0))
      } catch (err) {
        console.error('Employees fetch error:', err)
        setData([])
        setUnauth(true)
      } finally {
        setLoading(false)
      }
    }

    if (status === 'authenticated') loadEmployeeData()
  }, [page, session, status])

  async function handleReadyCheck(e) {
    e.preventDefault()
    if (!data.length) return alert('ยังไม่มีข้อมูลพนักงาน')

    const allActive = data.every(u => u.role === 'employee' && u.status === 'active')
    if (allActive) alert('มีความพร้อม')
    else {
      const r = data.find(u => u.status !== 'active')
      if (r) router.push(`/hr/employees/${r.user_id}`)
    }
  }

  const filtered = data.filter(u => {
    const t = q.toLowerCase()
    return (
      u.user_name?.toLowerCase().includes(t) ||
      u.emp_number?.toLowerCase().includes(t) ||
      u.department_name?.toLowerCase().includes(t)
    )
  })

  if (unauth) return <p>กรุณาเข้าสู่ระบบ</p>
  if (loading) return <p>Loading...</p>
  if (status === 'loading') return
  if (!session?.user?.id) return

  return (
    <div>
      <h2 style={{ color: '#0f2f75' }}>Employees</h2>
      <div className="toolbar">
        <input
          className="input-sm"
          placeholder="ค้นหา ชื่อ/รหัส/แผนก"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <a className="btn-ghost" href="/hr/employees/Add/">
          เพิ่ม/แก้ไข
        </a>
        <a className="btn-ghost" href="#" onClick={handleReadyCheck}>
          ตรวจความพร้อม (Ready Check)
        </a>
      </div>

      <div className="table-card">
        <div
          className="pill"
          style={{ gridTemplateColumns: '1fr 2fr 1fr 1fr 120px' }}
        >
          <strong>รหัส</strong>
          <strong>ชื่อ</strong>
          <strong>แผนก</strong>
          <strong>หัวหน้า</strong>
          <span />
        </div>

        {filtered.length === 0 && (
          <div className="pill">
            <em>ไม่พบข้อมูล</em>
          </div>
        )}

        {filtered.map((r, i) => (
          <div
            key={r.user_id ?? i}
            className="pill"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 2fr 1fr 1fr 120px',
            }}
          >
            <div>{r.emp_number || '-'}</div>
            <div>{r.user_name}</div>
            <div>{r.department_name || '-'}</div>
            <div>{r.lead_name || '-'}</div>
            <div>
              <a className="btn" href={`/hr/employees/${r.user_id}`}>
                โปรไฟล์
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* --- Pagination --- */}
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <button
          className="btn-ghost"
          disabled={page <= 1}
          onClick={() => setPage(p => p - 1)}
        >
          ◀ ก่อนหน้า
        </button>
        <span style={{ margin: '0 12px' }}>หน้า {page}</span>
        <button
          className="btn-ghost"
          disabled={data.length < limit}
          onClick={() => setPage(p => p + 1)}
        >
          ถัดไป ▶
        </button>
      </div>
    </div>
  )
}
