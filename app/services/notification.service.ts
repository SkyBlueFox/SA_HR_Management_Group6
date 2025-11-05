export async function getNotifications() {
  const res = await fetch('/api/system/notification', { cache: 'no-store' })
  const data = await res.json()
  if (!data.ok) throw new Error(data.message || 'โหลดแจ้งเตือนไม่สำเร็จ')
  return data.data || []
}

export async function markNotificationAsSent(notify_id: number) {
  const res = await fetch('/api/system/notification', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ notify_id })
  })
  const data = await res.json()
  if (!data.ok) throw new Error(data.message || 'อัปเดตสถานะไม่สำเร็จ')
  return true
}

export async function addNotification(payload: {
  round_id?: number | null
  recipients: string
  event: string
  channel?: string
}) {
  const res = await fetch('/api/system/notification', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  const data = await res.json()
  if (!data.ok) throw new Error(data.message || 'เพิ่มแจ้งเตือนไม่สำเร็จ')
  return data
}



