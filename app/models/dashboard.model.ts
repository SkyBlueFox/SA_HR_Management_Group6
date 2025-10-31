import type { PoolConnection, RowDataPacket } from 'mysql2/promise'

export interface DashboardSummary {
  teams: number
  pendingReviews: number
  dueThisWeek: number
  completedThisMonth: number
}

export const DashboardModel = {
  async getSummary(conn: PoolConnection): Promise<DashboardSummary> {
    // 1) ทีมทั้งหมด (เฉพาะแผนกที่มีพนักงาน)
    const [r1] = await conn.query<RowDataPacket[]>(`
      SELECT COUNT(DISTINCT d.department_id) AS total
      FROM Department d
      JOIN Employee e ON e.department_id = d.department_id
      WHERE e.status = 'active'
    `)


    // 2) คงค้างรีวิว (evaluation ที่ยัง draft)
    const [r2] = await conn.query<RowDataPacket[]>(`
      SELECT COUNT(*) AS total
      FROM Evaluation
      WHERE status = 'draft'
    `)

    // 3) ครบกำหนดสัปดาห์นี้ (รอบที่จบภายใน 7 วัน)
    const [r3] = await conn.query<RowDataPacket[]>(`
      SELECT COUNT(*) AS total
      FROM EvalRound
      WHERE end_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
    `)

    // 4) รีวิวเสร็จเดือนนี้ (submitted ภายในเดือนปัจจุบัน)
    const [r4] = await conn.query<RowDataPacket[]>(`
      SELECT COUNT(*) AS total
      FROM Evaluation
      WHERE status = 'submitted'
        AND MONTH(updated_at) = MONTH(CURDATE())
        AND YEAR(updated_at) = YEAR(CURDATE())
    `)

    return {
      teams: r1[0]?.total || 0,
      pendingReviews: r2[0]?.total || 0,
      dueThisWeek: r3[0]?.total || 0,
      completedThisMonth: r4[0]?.total || 0,
    }
  },
}
