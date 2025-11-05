import type { PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise'
import { BaseModel } from './base.model'

export class EvaluationModel {
  constructor(private conn: PoolConnection) {}

  async createOne(data: {
    employee_id: number
    evaluator_id: number
    round_id: number
    schema_id: number
  }) {
    const [res] = await this.conn.query<ResultSetHeader>(
      `INSERT INTO Evaluation (employee_id, evaluator_id, round_id, schema_id, status)
       VALUES (?, ?, ?, ?, 'draft')`,
      [data.employee_id, data.evaluator_id, data.round_id, data.schema_id]
    )
    return res.insertId
  }

  async list(userId: number, role: string) {
    const [rows] = await this.conn.query<RowDataPacket[]>(`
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
        r.status AS round_status,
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
  }

  async getDetail(evaluation_id: number) {
    const [evalRows]: any = await this.conn.query(`
      SELECT e.evaluation_id, e.status, emp.employee_id, u.name AS employee_name, r.round_name
      FROM Evaluation e
      JOIN Employee emp ON e.employee_id = emp.employee_id
      JOIN Users u ON emp.user_id = u.user_id
      JOIN EvalRound r ON e.round_id = r.round_id
      WHERE e.evaluation_id = ?
    `, [evaluation_id])

    const [scoreRows]: any = await this.conn.query(`
      SELECT gi.item_id, gi.item_name, gi.weight, gi.max_score,
             es.score_value, es.comment
      FROM EvaluationScore es
      JOIN GradeItem gi ON es.item_id = gi.item_id
      WHERE es.evaluation_id = ?
    `, [evaluation_id])

    return { evaluation: evalRows[0], scores: scoreRows }
  }

  // async updateScores(evaluation_id: number, scores: any[]) {
  //   if (!Array.isArray(scores) || scores.length === 0) return
  //   for (const s of scores) {
  //     await this.conn.query(
  //       `UPDATE EvaluationScore SET score_value=? WHERE evaluation_id=? AND item_id=?`,
  //       [s.score_value ?? null, evaluation_id, s.item_id]
  //     )
  //   }
  //   await this.conn.query(
  //     `UPDATE Evaluation SET status='submitted', updated_at=CURRENT_TIMESTAMP WHERE evaluation_id=?`,
  //     [evaluation_id]
  //   )
  // }


  async updateScores(evaluation_id: number, scores: any[]) {
    if (!Array.isArray(scores) || scores.length === 0) return

    let hasPerf = false, hasBeh = false, hasAtt = false

    for (const s of scores) {
      await this.conn.query(
        `UPDATE EvaluationScore SET score_value=? WHERE evaluation_id=? AND item_id=?`,
        [s.score_value ?? null, evaluation_id, s.item_id]
      )

       // ตรวจสอบคะแนน
      const [rows] = await this.conn.query<RowDataPacket[]>(
        `SELECT item_id, score_value 
        FROM EvaluationScore 
        WHERE evaluation_id=?`,
        [evaluation_id]
      );

      const allFilled = rows.every(r => r.score_value != null && r.score_value > 0);

      if (allFilled) {
        await this.conn.query(
          `UPDATE Evaluation 
          SET status='submitted', updated_at=CURRENT_TIMESTAMP 
          WHERE evaluation_id=?`,
          [evaluation_id]
        );
      } else {
        await this.conn.query(
          `UPDATE Evaluation 
          SET updated_at=CURRENT_TIMESTAMP 
          WHERE evaluation_id=?`,
          [evaluation_id]
        );
      }
    }
  }

 async getScoreSummary(evaluation_id?: number) {
  let sql = `
    SELECT 
      e.evaluation_id,
      u.name AS employee_name,
      d.department_id,
      d.department_name,
      SUM(CASE WHEN gi.item_name LIKE '%Performance%' THEN es.score_value ELSE 0 END) AS performance,
      SUM(CASE WHEN gi.item_name LIKE '%Behavior%' THEN es.score_value ELSE 0 END) AS behavior,
      SUM(CASE WHEN gi.item_name LIKE '%Attendance%' THEN es.score_value ELSE 0 END) AS attendance
    FROM Evaluation e
    JOIN Users u ON e.employee_id = u.user_id
    JOIN Employee emp ON emp.user_id = u.user_id
    JOIN Department d ON emp.department_id = d.department_id
    JOIN EvaluationScore es ON e.evaluation_id = es.evaluation_id
    JOIN GradeItem gi ON es.item_id = gi.item_id
  `
  const params: any[] = []
  if (evaluation_id) {
    sql += ` WHERE e.evaluation_id = ?`
    params.push(evaluation_id)
  }

  sql += ` GROUP BY e.evaluation_id, d.department_id, d.department_name`

  const [rows] = await this.conn.query<RowDataPacket[]>(sql, params)
  return evaluation_id ? rows[0] ?? null : rows
}






 async recalcAll(round_id?: number) {
  const where = round_id ? 'WHERE e.round_id = ?' : ''
  const params = round_id ? [round_id] : []

  await this.conn.query(
    `
    UPDATE Evaluation e
    JOIN (
      SELECT 
        es.evaluation_id,
        SUM(CASE WHEN gi.item_name='Performance' THEN es.score_value*es.weight/100 ELSE 0 END) AS subtotal_performance,
        SUM(CASE WHEN gi.item_name='Behavior' THEN es.score_value*es.weight/100 ELSE 0 END) AS subtotal_behavior,
        SUM(CASE WHEN gi.item_name='Attendance' THEN es.score_value*es.weight/100 ELSE 0 END) AS subtotal_attendance
      FROM EvaluationScore es
      JOIN GradeItem gi ON es.item_id=gi.item_id
      GROUP BY es.evaluation_id
    ) s ON e.evaluation_id=s.evaluation_id
    ${where}
    SET 
      e.subtotal_performance = COALESCE(s.subtotal_performance,0),
      e.subtotal_behavior = COALESCE(s.subtotal_behavior,0),
      e.subtotal_attendance = COALESCE(s.subtotal_attendance,0),
      e.total_score = COALESCE(s.subtotal_performance,0)+COALESCE(s.subtotal_behavior,0)+COALESCE(s.subtotal_attendance,0),
      e.result_candidate = IF(e.total_score>=3,'pass','fail'),
      e.updated_at = CURRENT_TIMESTAMP,
      e.status = CASE 
        WHEN e.status = 'submitted' THEN 'calculated'
        ELSE e.status
      END
    `,
    params
  )

  return { ok: true }
}


  async finalize(mode: 'fixed' | 'curve', author: number) {
    await this.conn.query(
      `INSERT INTO GradeCutSnapshot (params, mode, author)
       VALUES (?, ?, ?)`,
      [JSON.stringify({ timestamp: new Date() }), mode, author]
    )

    if (mode === 'fixed') {
      await this.conn.query(`
        UPDATE Evaluation
        SET grade = CASE
            WHEN total_score >= 4.5 THEN 'A'
            WHEN total_score >= 4.0 THEN 'B'
            WHEN total_score >= 3.0 THEN 'C'
            WHEN total_score >= 2.0 THEN 'D'
            ELSE 'F' END,
          result_candidate = IF(total_score >= 3.0,'pass','fail'),
          validation_status='pass',
          updated_at=CURRENT_TIMESTAMP
        WHERE status='submitted'
      `)
    } else {
      await this.conn.query(`
        WITH ranked AS (
          SELECT evaluation_id,
                 PERCENT_RANK() OVER (ORDER BY total_score DESC) AS pct
          FROM Evaluation WHERE status='submitted'
        )
        UPDATE Evaluation e
        JOIN ranked r ON e.evaluation_id=r.evaluation_id
        SET e.grade = CASE
            WHEN r.pct <= 0.1 THEN 'A'
            WHEN r.pct <= 0.3 THEN 'B'
            WHEN r.pct <= 0.6 THEN 'C'
            WHEN r.pct <= 0.9 THEN 'D'
            ELSE 'F' END,
          e.result_candidate = IF(r.pct <= 0.9,'pass','fail'),
          e.validation_status='pass',
          e.updated_at=CURRENT_TIMESTAMP
      `)
    }
    return { ok: true }
  }

  async getMyResults(user_id: number) {
    const [rows] = await this.conn.query<RowDataPacket[]>(`
      SELECT e.evaluation_id, e.status, e.total_score, e.grade,
             r.round_name, r.start_date, r.end_date,
             rep.report_id, a.meta->>'$.file' AS file_path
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
  }

  async getEvalHistory(employee_id: number) {
    const [rows] = await this.conn.query<RowDataPacket[]>(`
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
    `, [employee_id])
    return rows
  }
}


export class EvalRoundModel extends BaseModel<RowDataPacket> {
  constructor(conn: PoolConnection) {
    super(conn)
  }


  async create(data: {
    round_name: string
    start_date: string
    end_date: string
    deadline: string
    grace: number
    grading_mode: 'fixed' | 'curve'
    params?: string | null
    description?: string | null
    status: 'draft' | 'active' | 'closed'
  }) {
    const [res] = await this.conn.query<ResultSetHeader>(
      `INSERT INTO EvalRound
        (round_name, start_date, end_date, deadline, grace, grading_mode, params, description, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.round_name,
        data.start_date,
        data.end_date,
        data.deadline,
        data.grace ?? 0,
        data.grading_mode || 'fixed',
        data.params ?? null,
        data.description ?? null,
        data.status
      ]
    )
    return res.insertId
  }



  async list(status?: string) {
    let sql = `SELECT * FROM EvalRound`
    const params: any[] = []
    if (status) { sql += ' WHERE status = ?'; params.push(status) }
    sql += ' ORDER BY created_at DESC'
    const [rows] = await this.conn.query<RowDataPacket[]>(sql, params)
    return rows
  }

  async findActive() {
    const [rows]: any = await this.conn.query(`SELECT * FROM EvalRound WHERE status='active' LIMIT 1`)
    return rows[0] ?? null
  }

  async findById(round_id: number) {
    const rows = await this.q<RowDataPacket[]>(`
      SELECT * FROM EvalRound WHERE round_id = ?
    `, [round_id])
    return rows[0] || null
  }



  async updateStatus(round_id: number, newStatus: 'draft' | 'active' | 'closed') {
    await this.conn.query(`UPDATE EvalRound SET status=? WHERE round_id=?`, [newStatus, round_id])
  }
}


export class GradeModel {
  constructor(private conn: PoolConnection) {}


  async getRoundWithEvaluations(round_id: number) {
    const [rounds] = await this.conn.query<RowDataPacket[]>(
      `SELECT round_id, params FROM EvalRound WHERE round_id = ?`,
      [round_id]
    )
    if (!rounds.length) return null
    const params = JSON.parse(rounds[0].params || '{}')

    const [rows] = await this.conn.query<RowDataPacket[]>(
      `SELECT 
        e.evaluation_id,
        u.name AS employee_name,
        e.subtotal_performance,
        e.subtotal_behavior,
        e.subtotal_attendance,
        e.total_score
      FROM Evaluation e
      JOIN Users u ON e.employee_id = u.user_id
      WHERE e.round_id = ?`,
      [round_id]
    )

    return { rows, params }
  }

  async createSchema(name: string, description?: string, version?: string) {
    const [res] = await this.conn.query<ResultSetHeader>(
      `INSERT INTO GradeSchema (schema_name, description, version) VALUES (?, ?, ?)`,
      [name, description ?? null, version ?? null]
    )
    return res.insertId
  }

  async addItems(
    schemaId: number,
    items: { item_name: string; weight: number; max_score?: number }[]
  ) {
    if (!items.length) throw new Error('ไม่มีหัวข้อเกณฑ์')

    const values = items.map(i => [schemaId, i.item_name, null, i.weight, i.max_score ?? 5.0])
    await this.conn.query(
      `
      INSERT INTO GradeItem (schema_id, item_name, description, weight, max_score)
      VALUES ?
      ON DUPLICATE KEY UPDATE
        weight = VALUES(weight),
        max_score = VALUES(max_score),
        created_at = NOW()
      `,
      [values]
    )
  }


  async getSchemaWithItems(schemaId: number) {
    const [schemas] = await this.conn.query<RowDataPacket[]>(
      `SELECT * FROM GradeSchema WHERE schema_id = ?`,
      [schemaId]
    )
    if (!schemas.length) return null
    const [items] = await this.conn.query<RowDataPacket[]>(
      `SELECT * FROM GradeItem WHERE schema_id = ? ORDER BY item_id`,
      [schemaId]
    )
    return { ...schemas[0], items }
  }

  async getLatestSchema() {
    const [rows] = await this.conn.query<RowDataPacket[]>(
      `SELECT * FROM GradeSchema ORDER BY schema_id DESC LIMIT 1`
    )
    return rows[0] ?? null
  }

  async insertScores(evaluation_id: number, items: any[]) {
    if (!items?.length) return
    const values = items.map(it => [evaluation_id, it.item_id, null, it.weight, null])
    await this.conn.query(
      `INSERT INTO EvaluationScore (evaluation_id, item_id, score_value, weight, comment) VALUES ?`,
      [values]
    )
  }

    /** อัปเดตคะแนนเต็มสูงสุดของ Schema */
  async updateMaxScore(schema_id: number, max_score: number) {
    await this.conn.query(
        `UPDATE GradeItem SET max_score = ? WHERE schema_id = ?`,
        [max_score, schema_id]
    )
    }


}
