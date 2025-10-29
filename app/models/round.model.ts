import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { conn } from '../lib/db';

export type EvalRoundRow = RowDataPacket & {
  round_id: number;
  round_name: string | null,
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  status: 'draft' | 'active' | 'closed';
  created_at: string;
};

export type PublicEvalRound = Pick<
  EvalRoundRow,
  'round_id' | 'round_name' | 'start_date' | 'end_date' | 'description' | 'status'| 'created_at'
>;

export function toPublic(r: EvalRoundRow): PublicEvalRound {
  const { round_id,round_name, start_date, end_date,  description, status, created_at } = r;
  return { round_id,round_name, start_date, end_date, description, status,  created_at };
}


export const EvalRoundModel = {

  async createRound(data: Pick<EvalRoundRow, | 'round_name' | 'start_date' | 'end_date' | 'description' | 'status'>) {
    const { round_name, status, description, start_date, end_date} = data
    const [res] = await conn.query<ResultSetHeader>(
        `INSERT INTO EvalRound (round_name, start_date, end_date, description, status)
        VALUES (?, ?, ?, ?, ?)`,
        [round_name, start_date, end_date,  description, status,]
    )
    return res.insertId
    },


    async findRound(round_id: number) {
      const [rows] = await conn.query<RowDataPacket[]>(
        `SELECT * FROM EvalRound WHERE round_id = ? LIMIT 1`,
        [round_id]
      )
      return rows[0] || null
    },

  async listAll(status?: string): Promise<RowDataPacket[]> {
    let query = `SELECT * FROM EvalRound`
    const params: any[] = []

    if (status) {
      query += ` WHERE status = ?`
      params.push(status)
    }

    query += ` ORDER BY created_at DESC`

    const [rows] = await conn.query<RowDataPacket[]>(query, params)
    return rows
  },

  async findActiveRound() {
        const [rows]: any = await conn.query(
            'SELECT * FROM EvalRound WHERE status = "active" LIMIT 1'
        );
        return rows[0] || null;
    },

  async updateStatus(round_id: number, newStatus: 'draft' | 'active' | 'closed') {
    await conn.query(`UPDATE EvalRound SET status = ? WHERE round_id = ?`, [
      newStatus,
      round_id
    ])
  },






};
//   async findRoundByEmploy(lead_id: number | null): Promise<string | null> {
//     if (!lead_id) return null;
//     const [rows]: any = await conn.query(
//       'SELECT name FROM users WHERE user_id = ?',
//       [lead_id]
//     );
//     return rows.length ? rows[0].name : null;
//   },

//   async updateDepartmentLead(department_id: number, lead_id: number | null, lead_name: string | null) {
//     const [res] = await conn.query<ResultSetHeader>(
//       `UPDATE department
//        SET lead_id = ?, lead_name = ?
//        WHERE department_id = ?`,
//       [lead_id, lead_name, department_id]
//     );
//     return res.affectedRows > 0;
//   },

