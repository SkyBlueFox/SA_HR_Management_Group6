import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { conn } from '../lib/db';

export type EvaluationRow = RowDataPacket & {
  evaluation_id: number;
  employee_id: number;
  evaluator_id: number;
  round_id: number;
  schema_id: number | null;
  total_score: number | null;
  grade: string | null;
  comment: string | null;
  status: 'draft' | 'submitted' | 'approved';
  created_at: string;
  updated_at: string;
};

export const EvaluationModel = {
  async createOne(data: {
    employee_id: number
    evaluator_id: number
    round_id: number
    schema_id: number
  }) {
    const [res] = await conn.query<ResultSetHeader>(
      `INSERT INTO Evaluation 
       (employee_id, evaluator_id, round_id, schema_id, status)
       VALUES (?, ?, ?, ?, 'draft')`,
      [data.employee_id, data.evaluator_id, data.round_id, data.schema_id]
    )
    return res.insertId
  },



  async findEvaluation(evaluation_id: number) {
    const [rows] = await conn.query<EvaluationRow[]>(
      `SELECT * FROM Evaluation WHERE evaluation_id = ?`,
      [evaluation_id]
    );
    return rows[0] || null;
  }


};
