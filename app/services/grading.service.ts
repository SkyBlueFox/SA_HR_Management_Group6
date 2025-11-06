
export async function getEvalRounds() {
  try {
    const res = await fetch('/api/evaluation/rounds', { cache: 'no-store' })
    const data = await res.json()
    if (!data.ok) throw new Error(data.message || 'โหลดข้อมูลรอบการประเมินล้มเหลว')
    return data.data || []
  } catch (err: any) {
    console.error('getEvalRounds error:', err)
    throw err
  }
}






// export async function getSimulatedGrades(round_id) {
//   try {
//     // ดึงข้อมูลทั้งหมดมาก่อน
//     const res = await fetch('/api/evaluation', { cache: 'no-store' })
//     const data = await res.json()
//     if (!data.ok) throw new Error('โหลดข้อมูลการประเมินไม่สำเร็จ')

//     // กรองเฉพาะของรอบที่ต้องการ
//     const rows = (data.data || []).filter(r => r.round_id === round_id)

//     if (rows.length === 0)
//       throw new Error('ไม่พบข้อมูลใบประเมินในรอบนี้')

//     // mock params ชั่วคราวเพื่อให้ simulateGrades ทำงานได้
//     const params = {
//       grading_mode: rows[0]?.grading_mode || 'fixed'
//     }

//     const simulated = simulateGrades(rows, params)
//     return simulated
//   } catch (err) {
//     console.error('getSimulatedGrades error:', err)
//     throw err
//   }
// }



export function simulateGrades(rows: any[], params?: any) {
  const mode = params?.grading_mode || 'fixed'
  const grade_cut = params?.grade_cut || {}

  // รวมคะแนนย่อยเป็น total_score
  const scores = rows.map((r: any) => {
    const perf = Number(r.subtotal_performance) || 0
    const behv = Number(r.subtotal_behavior) || 0
    const att = Number(r.subtotal_attendance) || 0
    const total = perf + behv + att
    const total_score = Number(total.toFixed(2))
    return { ...r, total_score }
  })

  // --- Fixed grading ---
  if (mode === 'fixed') {
    const cut = {
      A: grade_cut.A ?? 4.5,
      B: grade_cut.B ?? 4.0,
      C: grade_cut.C ?? 3.0,
      D: grade_cut.D ?? 2.0,
    }

    return scores.map((r: any) => {
      const s = r.total_score || 0
      let grade = 'F'
      if (s >= cut.A) grade = 'A'
      else if (s >= cut.B) grade = 'B'
      else if (s >= cut.C) grade = 'C'
      else if (s >= cut.D) grade = 'D'
      return { ...r, grade }
    })
  }

  // --- Curve grading ---
  const sorted = [...scores].sort((a, b) => (b.total_score || 0) - (a.total_score || 0))
  const n = sorted.length

  return sorted.map((r: any, i: number) => {
    const rank = (i + 1) / n
    let grade = 'F'
    if (rank <= 0.1) grade = 'A'
    else if (rank <= 0.3) grade = 'B'
    else if (rank <= 0.6) grade = 'C'
    else if (rank <= 0.9) grade = 'D'
    return { ...r, grade }
  })
}


