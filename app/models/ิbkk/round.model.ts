import type { PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise'

export type EvalRoundRow = RowDataPacket & {
  round_id: number
  round_name: string | null
  start_date: string | null
  end_date: string | null
  description: string | null
  status: 'draft' | 'active' | 'closed'
  created_at: string
}

export type PublicEvalRound = Pick<
  EvalRoundRow,
  'round_id' | 'round_name' | 'start_date' | 'end_date' | 'description' | 'status' | 'created_at'
>

export function toPublic(r: EvalRoundRow): PublicEvalRound {
  const { round_id, round_name, start_date, end_date, description, status, created_at } = r
  return { round_id, round_name, start_date, end_date, description, status, created_at }
}

export const EvalRoundModel = {
  async createRound(
    connection: PoolConnection,
    data: Pick<EvalRoundRow, 'round_name' | 'start_date' | 'end_date' | 'description' | 'status'>
  ) {
    const { round_name, status, description, start_date, end_date } = data
    const [res] = await connection.query<ResultSetHeader>(
      `INSERT INTO EvalRound (round_name, start_date, end_date, description, status)
       VALUES (?, ?, ?, ?, ?)`,
      [round_name, start_date, end_date, description, status]
    )
    return res.insertId
  },

  async findRound(connection: PoolConnection, round_id: number) {
    const [rows] = await connection.query<RowDataPacket[]>(
      `SELECT * FROM EvalRound WHERE round_id = ? LIMIT 1`,
      [round_id]
    )
    return rows[0] || null
  },

  async listAll(connection: PoolConnection, status?: string): Promise<RowDataPacket[]> {
    let query = `SELECT * FROM EvalRound`
    const params: any[] = []

    if (status) {
      query += ` WHERE status = ?`
      params.push(status)
    }

    query += ` ORDER BY created_at DESC`

    const [rows] = await connection.query<RowDataPacket[]>(query, params)
    return rows
  },

  async findActiveRound(connection: PoolConnection) {
    const [rows]: any = await connection.query(
      `SELECT * FROM EvalRound WHERE status = "active" LIMIT 1`
    )
    return rows[0] || null
  },

  async updateStatus(
    connection: PoolConnection,
    round_id: number,
    newStatus: 'draft' | 'active' | 'closed'
  ) {
    await connection.query(`UPDATE EvalRound SET status = ? WHERE round_id = ?`, [
      newStatus,
      round_id,
    ])
  },
}
