import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { conn } from '../lib/db';

export type EvalRoundRow = RowDataPacket & {
  round_id: number;
  name: string | null,
  status: 'draft' | 'active' | 'closed';
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  created_by: number;
  created_at: string;
};

export type PublicEvalRound = Pick<
  EvalRoundRow,
  'round_id' | 'name' | 'status' | 'description' | 'start_date' | 'end_date' | 'created_by' | 'created_at'
>;

export function toPublic(r: EvalRoundRow): PublicEvalRound {
  const { round_id, name, status, description, start_date, end_date, created_by, created_at } = r;
  return { round_id, name, status, description, start_date, end_date, created_by, created_at };
}


export const EvalRoundModel = {

  async createRound(data: Pick<EvalRoundRow, 'name' | 'status' | 'description' | 'start_date' | 'end_date' | 'created_by'>) {
    const { name, status, description, start_date, end_date, created_by } = data
    const [res] = await conn.query<ResultSetHeader>(
        `INSERT INTO EvalRound (name, status, description, start_date, end_date, created_by)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [name, status, description, start_date, end_date, created_by]
    )
    return res.insertId
    },


  async findRound(round_id: number) {
    const [rows]: any = await conn.query(
      `SELECT * FROM EvalRound WHERE round_id = ?`,
      [round_id]
    );
    return rows[0] || null;
  },

  async listRounds() {
    const [rows]: any = await conn.query(`
      SELECT round_id, name, status, description, start_date, end_date, created_by, created_at
      FROM EvalRound
      ORDER BY round_id DESC
    `);
    return rows;
  },

  async findActiveRound() {
        const [rows]: any = await conn.query(
            'SELECT * FROM EvalRound WHERE status = "active" LIMIT 1'
        );
        return rows[0] || null;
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

