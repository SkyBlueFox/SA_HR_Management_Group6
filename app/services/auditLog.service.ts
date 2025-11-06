export async function getAuditLogs() {
  const res = await fetch('/api/system/audit', { cache: 'no-store' })
  const data = await res.json()
  if (!data.ok) throw new Error(data.message || 'โหลดประวัติการเปลี่ยนแปลงไม่สำเร็จ')
  return data.data || []
}

export async function addAuditLog(payload: {
  entity: string
  action: string
  actor: string
  before_state?: any
  after_state?: any
  updated_id: number
}) {
  const res = await fetch('/api/system/audit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  const data = await res.json()
  if (!data.ok) throw new Error(data.message || 'เพิ่มบันทึก Audit ล้มเหลว')
  return data
}
