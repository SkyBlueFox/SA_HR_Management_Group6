import type { PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise'


export class ReportModel {
  constructor(private conn: PoolConnection) {}

  async getFilePath(report_id: number) {
    const [rows] = await this.conn.query<RowDataPacket[]>(`
      SELECT a.meta->>'$.file' AS file_path, a.meta->>'$.name' AS file_name
      FROM Report r
      JOIN Attachment a ON r.attachment_id = a.attachment_id
      WHERE r.report_id = ?
    `, [report_id])
    return rows[0] || null
  }

  async insert({ evaluation_id, attachment_id, filters }: { evaluation_id: number; attachment_id: number; filters: any }) {
    const [res] = await this.conn.query<ResultSetHeader>(`
      INSERT INTO Report (evaluation_id, attachment_id, filters)
      VALUES (?, ?, ?)
    `, [evaluation_id, attachment_id, JSON.stringify(filters)])
    return res.insertId
  }

  async listAll(scope: string, user: any) {
    let whereClause = ''
    const params: any[] = []

    if (scope === 'lead') {
      // หาลูกทีมในแผนกที่หัวหน้าคนนั้นเป็น lead_id
      whereClause = `
        WHERE emp.department_id IN (
          SELECT department_id FROM Department WHERE lead_id = ?
        )
      `
      params.push(user.id)
    } else if (scope === 'employee') {
      // พนักงานเห็นเฉพาะของตัวเอง
      whereClause = 'WHERE emp.user_id = ?'
      params.push(user.id)
    }

    const [rows] = await this.conn.query<RowDataPacket[]>(`
      SELECT 
          r.report_id,
          r.evaluation_id,
          r.generated_at,
          a.meta->>'$.name' AS file_name,
          ev.round_name,
          ev.status AS round_status,
          e.status AS evaluation_status,
          emp.emp_number,
          u.name AS employee_name,
          u.email AS employee_email,
          d.department_name,
          d.lead_name
      FROM Report r
      JOIN Evaluation e ON r.evaluation_id = e.evaluation_id
      JOIN EvalRound ev ON e.round_id = ev.round_id
      JOIN Employee emp ON e.employee_id = emp.employee_id
      JOIN Users u ON emp.user_id = u.user_id
      LEFT JOIN Department d ON emp.department_id = d.department_id
      LEFT JOIN Attachment a ON r.attachment_id = a.attachment_id
      ${whereClause}
      ORDER BY r.generated_at DESC
    `, params)

    return rows
  }



}


export class ReadReceiptModel {
  constructor(private conn: PoolConnection) {}

  async insert(reportId: number, role: string) {
    await this.conn.query(`
      INSERT INTO ReadReceipt (report_id, user_role)
      VALUES (?, ?)
    `, [reportId, role])
  }



   async listReadReceipts(round_id: number) {
    const [rows] = await this.conn.query<RowDataPacket[]>(`
      SELECT 
        u.name AS employee_name,
        ev.round_name,
        MAX(CASE WHEN rr.user_role = 'employee' THEN rr.opened_at END) AS viewed_at,
        CASE 
          WHEN MAX(CASE WHEN rr.user_role = 'employee' THEN rr.opened_at END) IS NOT NULL THEN 'viewed'
          ELSE 'pending'
        END AS status
      FROM Report r
      JOIN Evaluation e ON r.evaluation_id = e.evaluation_id
      JOIN Employee emp ON e.employee_id = emp.employee_id
      JOIN Users u ON emp.user_id = u.user_id
      JOIN EvalRound ev ON e.round_id = ev.round_id
      LEFT JOIN ReadReceipt rr ON rr.report_id = r.report_id
      WHERE ev.round_id = ?
      GROUP BY r.report_id, u.name, ev.round_name
      ORDER BY u.name
    `, [round_id])

    return rows
  }
}

export class AuditLogModel{
 constructor(private conn: PoolConnection) {}

 async findAll() {
    const [rows] = await this.conn.query<RowDataPacket[]>(`
      SELECT a.audit_id, a.entity, a.action, a.actor,
             a.before_state, a.after_state, a.changed_at,
             u.name AS updated_by
      FROM AuditLog a
      JOIN Users u ON a.updated_id = u.user_id
      ORDER BY a.changed_at DESC
    `)
    return rows
  }

  async insert(log: {
    entity: string
    action: string
    actor: string
    before_state?: any
    after_state?: any
    updated_id: number
  }) {
    await this.conn.query(
      `INSERT INTO AuditLog (entity, action, actor, before_state, after_state, updated_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        log.entity,
        log.action,
        log.actor,
        JSON.stringify(log.before_state || null),
        JSON.stringify(log.after_state || null),
        log.updated_id
      ]
    )
  }
}


export class NotifyModel {
  conn: PoolConnection

  constructor(conn: PoolConnection) {
    this.conn = conn
  }

  /** บันทึกการแจ้งเตือนใหม่ */
  async addNotification(params: {
    round_id?: number | null
    channel?: string
    recipients: string
    event: string
    status?: 'pending' | 'sent' | 'failed'
  }) {
    const { round_id = null, channel = 'system', recipients, event, status = 'pending' } = params
    const [res] = await this.conn.query<ResultSetHeader>(
      `INSERT INTO NotifyLog (round_id, channel, recipients, event, status)
       VALUES (?, ?, ?, ?, ?)`,
      [round_id, channel, recipients, event, status]
    )
    return res.insertId
  }

  /** ดึงรายการแจ้งเตือน (กรองตามผู้รับ) */
    async getNotifications(recipient: string) {
    const [rows] = await this.conn.query(
      `SELECT * FROM NotifyLog
       WHERE recipients LIKE ?
       ORDER BY sent_at DESC
       LIMIT 3`,
      [`%${recipient}%`]
    )
    return rows
  }

  /** อัปเดตสถานะแจ้งเตือน */
  async markNotificationAsSent(notifyId: number) {
    await this.conn.query(
      `UPDATE NotifyLog
       SET status='sent', sent_at=NOW()
       WHERE notify_id=?`,
      [notifyId]
    )
  }

  /** แจ้งเตือนเมื่อถึงเวลาทำ mini-review */
  async notifyMiniReview(round_id: number) {
    await this.addNotification({
      round_id,
      recipients: 'lead',
      event: 'mini_review_reminder',
      channel: 'system',
      status: 'pending'
    })
  }
}


// export type NotifyLogRow = RowDataPacket & {
//   notify_id: number
//   round_id: number | null
//   channel: string | null
//   recipients: string | null
//   status: 'pending' | 'sent' | 'failed'
//   event: string | null
//   sent_at: string
// }

// export type PublicNotify = Pick<
//   NotifyLogRow,
//   'notify_id' | 'round_id' | 'channel' | 'recipients' | 'status' | 'event' | 'sent_at'
// >

// function toPublic(n: NotifyLogRow): PublicNotify {
//   const { notify_id, round_id, channel, recipients, status, event, sent_at } = n
//   return { notify_id, round_id, channel, recipients, status, event, sent_at }
// }

// export class NotifyModel {
//   constructor(private conn: PoolConnection) {}

//   async all(): Promise<PublicNotify[]> {
//     const [rows] = await this.conn.query<NotifyLogRow[]>(
//       `SELECT * FROM NotifyLog ORDER BY sent_at DESC`
//     )
//     return rows.map(toPublic)
//   }

//   async findById(id: number): Promise<PublicNotify | null> {
//     const [rows] = await this.conn.query<NotifyLogRow[]>(
//       `SELECT * FROM NotifyLog WHERE notify_id = ?`,
//       [id]
//     )
//     return rows[0] ? toPublic(rows[0]) : null
//   }

//   async create(data: Omit<NotifyLogRow, 'notify_id' | 'sent_at'>): Promise<number> {
//     const [res] = await this.conn.query<ResultSetHeader>(
//       `INSERT INTO NotifyLog (round_id, channel, recipients, status, event)
//        VALUES (?, ?, ?, ?, ?)`,
//       [data.round_id, data.channel, data.recipients, data.status, data.event]
//     )
//     return res.insertId
//   }

//   async updateStatus(id: number, status: 'pending' | 'sent' | 'failed'): Promise<boolean> {
//     const [res] = await this.conn.query<ResultSetHeader>(
//       `UPDATE NotifyLog SET status = ? WHERE notify_id = ?`,
//       [status, id]
//     )
//     return res.affectedRows > 0
//   }
// }
