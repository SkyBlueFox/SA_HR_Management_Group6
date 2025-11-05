
export function simulateGrades(rows: any[], mode: string) {
  const scores = rows.map(r => {
    const perf = Number(r.subtotal_performance) || 0
    const behv = Number(r.subtotal_behavior) || 0
    const att  = Number(r.subtotal_attendance) || 0
    const total = perf + behv + att
    const total_score = Number(Math.min(total, 5).toFixed(2))
    return { ...r, total_score }
  })

  if (mode === 'fixed') {
    return scores.map(r => {
      const s = r.total_score
      let grade = 'F'
      if (s >= 4.5) grade = 'A'
      else if (s >= 4.0) grade = 'B'
      else if (s >= 3.0) grade = 'C'
      else if (s >= 2.0) grade = 'D'
      return { ...r, grade }
    })
  }

  const sorted = [...scores].sort((a, b) => b.total_score - a.total_score)
  const n = sorted.length
  return sorted.map((r, i) => {
    const rank = (i + 1) / n
    let grade = 'F'
    if (rank <= 0.1) grade = 'A'
    else if (rank <= 0.3) grade = 'B'
    else if (rank <= 0.6) grade = 'C'
    else if (rank <= 0.9) grade = 'D'
    return { ...r, grade }
  })
}
