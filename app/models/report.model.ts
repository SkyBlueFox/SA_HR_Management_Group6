import type { PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise'

export const ReportModel = {
  async getFilePath(conn, report_id) {
  const [rows] = await conn.query(`
    SELECT a.meta->>'$.file' AS file_path, a.meta->>'$.name' AS file_name
    FROM Report r
    JOIN Attachment a ON r.attachment_id = a.attachment_id
    WHERE r.report_id = ?
  `, [report_id])
  return rows[0] || null
},


  async insert(conn: PoolConnection, { evaluation_id, attachment_id, filters }) {
    const [res] = await conn.query<ResultSetHeader>(`
      INSERT INTO Report (evaluation_id, attachment_id, filters)
      VALUES (?, ?, ?)
    `, [evaluation_id, attachment_id, filters])
    return res.insertId
  },

  async listAll(conn) {
    const [rows] = await conn.query(`
    SELECT 
        r.report_id,
        r.evaluation_id,
        r.generated_at,
        a.meta->>'$.name' AS file_name,
        ev.round_name,
        emp.emp_number,
        u.name AS employee_name,
        u.email
    FROM Report r
    JOIN Evaluation e ON r.evaluation_id = e.evaluation_id
    JOIN EvalRound ev ON e.round_id = ev.round_id
    JOIN Employee emp ON e.employee_id = emp.employee_id
    JOIN Users u ON emp.user_id = u.user_id
    LEFT JOIN Attachment a ON r.attachment_id = a.attachment_id
    ORDER BY r.generated_at DESC
    `)
    return rows

    },

}
