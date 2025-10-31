import type { PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise'

export type EvaluationRow = RowDataPacket & {
  evaluation_id: number
  employee_id: number
  evaluator_id: number
  round_id: number
  schema_id: number | null
  total_score: number | null
  grade: string | null
  comment: string | null
  status: 'draft' | 'submitted' | 'approved'
  created_at: string
  updated_at: string
}

export const EvaluationModel = {
  async createOne(
    connection: PoolConnection,
    data: {
      employee_id: number
      evaluator_id: number
      round_id: number
      schema_id: number
    }
  ) {
    const [res] = await connection.query<ResultSetHeader>(
      `INSERT INTO Evaluation 
       (employee_id, evaluator_id, round_id, schema_id, status)
       VALUES (?, ?, ?, ?, 'draft')`,
      [data.employee_id, data.evaluator_id, data.round_id, data.schema_id]
    )
    return res.insertId
  },

  async listEvaluations(connection: PoolConnection, userId: number, role: string): Promise<RowDataPacket[]> {
    const [rows] = await connection.query<RowDataPacket[]>(`
      SELECT 
        emp.emp_number,
        u.email, 
        e.evaluation_id,
        e.status,
        e.total_score,
        e.grade,
        e.subtotal_performance,
        e.subtotal_behavior,
        e.subtotal_attendance,
        e.result_candidate,
        r.round_name,
        r.start_date,
        r.end_date,
        gs.schema_name,
        ue.name AS employee_name,
        d.department_name,
        ul.name AS evaluator_name
      FROM Evaluation e
      JOIN Employee emp ON e.employee_id = emp.employee_id
      JOIN Users ue ON emp.user_id = ue.user_id
      JOIN Users u ON emp.user_id = u.user_id 
      JOIN Users ul ON e.evaluator_id = ul.user_id
      JOIN Department d ON emp.department_id = d.department_id
      JOIN EvalRound r ON e.round_id = r.round_id
      JOIN GradeSchema gs ON e.schema_id = gs.schema_id
      WHERE (? = 'hr' OR e.evaluator_id = ?)
      ORDER BY e.created_at DESC
    `, [role, userId])
    return rows
  },

  async getEvaluationDetail(connection: PoolConnection, evaluation_id: number) {
    const [evalRows]: any = await connection.query(
      `
      SELECT e.evaluation_id, e.status, emp.employee_id, u.name AS employee_name, r.round_name
      FROM Evaluation e
      JOIN Employee emp ON e.employee_id = emp.employee_id
      JOIN Users u ON emp.user_id = u.user_id
      JOIN EvalRound r ON e.round_id = r.round_id
      WHERE e.evaluation_id = ?;
      `,
      [evaluation_id]
    )

    const [scoreRows]: any = await connection.query(
      `
      SELECT gi.item_id, gi.item_name, gi.weight, gi.max_score,
             es.score_value, es.comment
      FROM EvaluationScore es
      JOIN GradeItem gi ON es.item_id = gi.item_id
      WHERE es.evaluation_id = ?;
      `,
      [evaluation_id]
    )

    return { evaluation: evalRows[0], scores: scoreRows }
  },

  async updateScores(connection: PoolConnection, evaluation_id: number, scores: any[]) {
    if (!Array.isArray(scores) || scores.length === 0) return

    for (const s of scores) {
      await connection.query(
        `
        UPDATE EvaluationScore
        SET score_value = ?
        WHERE evaluation_id = ? AND item_id = ?
        `,
        [s.score_value ?? null, evaluation_id, s.item_id]
      )
    }

    await connection.query(
      `
      UPDATE Evaluation
      SET status = 'submitted',
          updated_at = CURRENT_TIMESTAMP
      WHERE evaluation_id = ?
      `,
      [evaluation_id]
    )
  },

  async recalculateAll(connection: PoolConnection, round_id: number | null = null) {
    const whereClause = round_id ? 'WHERE e.round_id = ?' : ''
    const params = round_id ? [round_id] : []

    await connection.query(
      `
      UPDATE Evaluation e
      JOIN (
        SELECT 
          es.evaluation_id,
          SUM(CASE WHEN gi.item_name = 'Performance' THEN es.score_value * es.weight / 100 ELSE 0 END) AS subtotal_performance,
          SUM(CASE WHEN gi.item_name = 'Behavior'   THEN es.score_value * es.weight / 100 ELSE 0 END) AS subtotal_behavior,
          SUM(CASE WHEN gi.item_name = 'Attendance' THEN es.score_value * es.weight / 100 ELSE 0 END) AS subtotal_attendance
        FROM EvaluationScore es
        JOIN GradeItem gi ON es.item_id = gi.item_id
        GROUP BY es.evaluation_id
      ) s ON e.evaluation_id = s.evaluation_id
      ${whereClause}
      SET 
        e.subtotal_performance = COALESCE(s.subtotal_performance, 0),
        e.subtotal_behavior    = COALESCE(s.subtotal_behavior, 0),
        e.subtotal_attendance  = COALESCE(s.subtotal_attendance, 0),
        e.total_score = COALESCE(s.subtotal_performance,0)
                      + COALESCE(s.subtotal_behavior,0)
                      + COALESCE(s.subtotal_attendance,0),
        e.result_candidate = IF(e.total_score >= 3, 'pass', 'fail'),
        e.updated_at = CURRENT_TIMESTAMP
      `,
      params
    )

    return { ok: true, message: 'Recalculated all evaluation scores' }
  },

  async finalizeGrades(connection: PoolConnection, mode: 'fixed' | 'curve', author: number) {
    // ฟังก์ชันนี้ใช้ transaction ที่ controller ควบคุมภายนอกได้
    // ที่นี่เพียงแต่ดำเนินการ query ตาม mode
    // การ begin/commit/rollback จะอยู่ใน controller
    const [snap] = await connection.query<ResultSetHeader>(
      `INSERT INTO GradeCutSnapshot (params, mode, author)
       VALUES (?, ?, ?)`,
      [JSON.stringify({ timestamp: new Date() }), mode, author]
    )

    if (mode === 'fixed') {
      await connection.query(`
        UPDATE Evaluation
        SET grade = CASE
            WHEN total_score >= 4.5 THEN 'A'
            WHEN total_score >= 4.0 THEN 'B'
            WHEN total_score >= 3.0 THEN 'C'
            WHEN total_score >= 2.0 THEN 'D'
            ELSE 'F'
          END,
          result_candidate = CASE
            WHEN total_score >= 3.0 THEN 'pass'
            ELSE 'fail'
          END,
          validation_status = 'pass',
          updated_at = CURRENT_TIMESTAMP
        WHERE status = 'submitted'
      `)
    } else {
      await connection.query(`
        WITH ranked AS (
          SELECT 
            evaluation_id,
            PERCENT_RANK() OVER (ORDER BY total_score DESC) AS pct
          FROM Evaluation
          WHERE status = 'submitted'
        )
        UPDATE Evaluation e
        JOIN ranked r ON e.evaluation_id = r.evaluation_id
        SET e.grade = CASE
            WHEN r.pct <= 0.1 THEN 'A'
            WHEN r.pct <= 0.3 THEN 'B'
            WHEN r.pct <= 0.6 THEN 'C'
            WHEN r.pct <= 0.9 THEN 'D'
            ELSE 'F'
          END,
          e.result_candidate = CASE
            WHEN r.pct <= 0.9 THEN 'pass'
            ELSE 'fail'
          END,
          e.validation_status = 'pass',
          e.updated_at = CURRENT_TIMESTAMP
      `)
    }

    return { ok: true, message: 'Finalized grades successfully' }
  },



   async getMyResults(conn: PoolConnection, user_id: number) {
    const [rows] = await conn.query<RowDataPacket[]>(`
      SELECT 
        e.evaluation_id,
        e.status,
        e.total_score,
        e.grade,
        r.round_name,
        r.start_date,
        r.end_date,
        rep.report_id,
        a.meta->>'$.file' AS file_path
      FROM Evaluation e
      JOIN Employee emp ON e.employee_id = emp.employee_id
      JOIN Users u ON emp.user_id = u.user_id
      JOIN EvalRound r ON e.round_id = r.round_id
      LEFT JOIN Report rep ON e.evaluation_id = rep.evaluation_id
      LEFT JOIN Attachment a ON rep.attachment_id = a.attachment_id
      WHERE u.user_id = ?
      ORDER BY r.end_date DESC
    `, [user_id])

    return rows
  },




    async getEvalHistory(conn, id) {
    const [rows] = await conn.query(`
      SELECT r.round_name AS round,
             ROUND(AVG(es.score_value), 2) AS overall,
             MIN(es.comment) AS strengths,
             MAX(es.comment) AS dev
      FROM Evaluation e
      JOIN EvalRound r ON e.round_id = r.round_id
      LEFT JOIN EvaluationScore es ON e.evaluation_id = es.evaluation_id
      WHERE e.employee_id = ?
      GROUP BY r.round_id
      ORDER BY r.start_date DESC
    `, [id])
    return rows
  }
}
