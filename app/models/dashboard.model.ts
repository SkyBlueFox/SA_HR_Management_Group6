import type { PoolConnection, RowDataPacket } from 'mysql2/promise'

export interface DashboardSummary {
  rounds: number
  pending: number
  employees: number
  reports: number
}

export const DashboardModel = {
  async getSummary(connection: PoolConnection): Promise<DashboardSummary> {
    const [r1] = await connection.query<RowDataPacket[]>(`
      SELECT COUNT(*) AS total 
      FROM EvalRound 
      WHERE status = 'active'
    `)

    const [r2] = await connection.query<RowDataPacket[]>(`
      SELECT COUNT(*) AS total 
      FROM Evaluation 
      WHERE status = 'draft'
    `)

    const [r3] = await connection.query<RowDataPacket[]>(`
      SELECT COUNT(*) AS total 
      FROM Employee
    `)

    const [r4] = await connection.query<RowDataPacket[]>(`
      SELECT COUNT(*) AS total 
      FROM Evaluation 
      WHERE status = 'submitted'
    `)

    return {
      rounds: r1[0]?.total || 0,
      pending: r2[0]?.total || 0,
      employees: r3[0]?.total || 0,
      reports: r4[0]?.total || 0,
    }
  },
}
