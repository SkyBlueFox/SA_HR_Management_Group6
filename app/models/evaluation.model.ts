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

    async listEvaluations(userId: number, role: string): Promise<RowDataPacket[]> {
    const [rows] = await conn.query<RowDataPacket[]>(`
      SELECT 
        emp.emp_number,
        e.evaluation_id,
        e.status,
        e.total_score,
        e.grade,
        r.round_name,
        r.start_date,
        r.end_date,
        gs.schema_name,
        ue.name AS employee_name,   -- ชื่อผู้ถูกประเมิน
        d.department_name,
        ul.name AS evaluator_name   -- ชื่อหัวหน้า 
        FROM Evaluation e
        JOIN Employee emp ON e.employee_id = emp.employee_id
        JOIN Users ue ON emp.user_id = ue.user_id           -- ผู้ถูกประเมิน
        JOIN Users ul ON e.evaluator_id = ul.user_id        -- ผู้ประเมิน
        JOIN Department d ON emp.department_id = d.department_id
        JOIN EvalRound r ON e.round_id = r.round_id
        JOIN GradeSchema gs ON e.schema_id = gs.schema_id
        WHERE (? = 'hr' OR e.evaluator_id = ?)
        ORDER BY e.created_at DESC
    `, [role, userId])

    return rows
  },

  async getEvaluationDetail(evaluation_id: number) {
    const [evalRows]: any = await conn.query(`
        SELECT e.evaluation_id, e.status, u.name AS employee_name, r.round_name
        FROM Evaluation e
        JOIN Employee emp ON e.employee_id = emp.employee_id
        JOIN Users u ON emp.user_id = u.user_id
        JOIN EvalRound r ON e.round_id = r.round_id
        WHERE e.evaluation_id = ?;
    `, [evaluation_id])

    const [scoreRows]: any = await conn.query(`
        SELECT gi.item_id, gi.item_name, gi.weight, gi.max_score,
            es.score_value, es.comment
        FROM EvaluationScore es
        JOIN GradeItem gi ON es.item_id = gi.item_id
        WHERE es.evaluation_id = ?;
    `, [evaluation_id])

    return { evaluation: evalRows[0], scores: scoreRows }
    },

    async updateScores(evaluation_id: number, scores: any[]) {
        for (const s of scores) {
            await conn.query(`
            UPDATE EvaluationScore
            SET score_value = ?, comment = ?
            WHERE evaluation_id = ? AND item_id = ?
            `, [s.score_value, s.comment, evaluation_id, s.item_id])
        }

        await conn.query(`
            UPDATE Evaluation
            SET status = 'submitted',
                updated_at = CURRENT_TIMESTAMP
            WHERE evaluation_id = ?
        `, [evaluation_id])
    },



};
