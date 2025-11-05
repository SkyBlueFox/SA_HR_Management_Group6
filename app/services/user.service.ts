export async function getUsers({
  page = 1,
  limit = 50,
  role,
}: { page?: number; limit?: number; role?: string } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (role) params.append('role', role)

  const res = await fetch(`/api/users?${params.toString()}`, { cache: 'no-store' })
  const data = await res.json()
  if (!data.ok) throw new Error(data.message || 'โหลดรายชื่อผู้ใช้ไม่สำเร็จ')
  return data.data || []
}


export async function getUser(userId: number | string) {
  const res = await fetch(`/api/users/${userId}`, { cache: 'no-store' })
  const data = await res.json()
  if (!res.ok || !data) throw new Error(data.message || 'โหลดข้อมูลผู้ใช้ไม่สำเร็จ')
  return data
}