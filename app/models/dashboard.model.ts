import { conn } from '../lib/db'
import type { RowDataPacket } from 'mysql2/promise'

export interface DashboardSummary {
  rounds: number
  pending: number
  employees: number
  reports: number
}

export const DashboardModel = {
  async getSummary(): Promise<DashboardSummary> {
    const [r1] = await conn.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM EvalRound WHERE status='active'`)
    const [r2] = await conn.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM Evaluation WHERE status='draft'`)
    const [r3] = await conn.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM Employee`)
    const [r4] = await conn.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM Evaluation WHERE status='submitted'`)

    return {
      rounds: r1[0].total,
      pending: r2[0].total,
      employees: r3[0].total,
      reports: r4[0].total
    }
  }
}
