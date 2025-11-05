export async function getEvalRounds() {
  const res = await fetch('/api/evaluation/rounds', { cache: 'no-store' })
  const data = await res.json()
  if (!data.ok) throw new Error(data.message || 'โหลดรอบประเมินไม่สำเร็จ')
  return data.data || []
}
