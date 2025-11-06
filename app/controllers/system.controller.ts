import fs from 'fs'
import path from 'path'
import { getConnection } from '../lib/db'
import type { RowDataPacket } from 'mysql2/promise'
import { ReportModel, ReadReceiptModel, NotifyModel, AuditLogModel} from '../models/system.model'
import { AttachmentModel } from '../models/operations.model'
import PDFDocument from "pdfkit/js/pdfkit.standalone.js"
import { NextResponse } from 'next/server'

export const SystemController = {
  /* ============================
     REPORT MANAGEMENT
  ============================ */
  // async listReports() {
  //   const conn = await getConnection()
  //   try {
  //     const data = await new ReportModel(conn).listAll()
  //     return { ok: true, status: 200, data }
  //   } catch (err: any) {
  //     return { ok: false, status: 500, message: err.message }
  //   } finally {
  //     conn.release()
  //   }
  // },

  async listReports(scope = 'all', user: any) {
  const conn = await getConnection()
  const repo = new ReportModel(conn)

  try {
    const data = await repo.listAll(scope, user)

    return { ok: true, status: 200, data }
  } finally {
    conn.release()
  }
},


  async downloadReport(report_id: number, role: string) {
    const conn = await getConnection()
    try {
      await conn.beginTransaction()
      const reportRepo = new ReportModel(conn)
      const receiptRepo = new ReadReceiptModel(conn)
      const report = await reportRepo.getFilePath(report_id)
      if (!report) return { ok: false, status: 404, message: 'Report not found' }

      const fullPath = path.join(process.cwd(), report.file_path)
      if (!fs.existsSync(fullPath))
        return { ok: false, status: 404, message: 'File not found' }

      await receiptRepo.insert(report_id, role)
      await conn.commit()

      const buffer = fs.readFileSync(fullPath)
      return {
        ok: true,
        status: 200,
        buffer,
        fileName: report.file_name,
        contentType: 'application/pdf',
      }
    } catch (err: any) {
      await conn.rollback()
      return { ok: false, status: 500, message: err.message }
    } finally {
      conn.release()
    }
  },

  async generateReport(evaluation_id: number, filters: any, creator: string) {
    const conn = await getConnection()
    const reportRepo = new ReportModel(conn)
    const attachmentRepo = new AttachmentModel(conn)
    try {
      const [exists] = await conn.query<RowDataPacket[]>(`
        SELECT report_id FROM Report WHERE evaluation_id = ?
      `, [evaluation_id])
      if (exists.length > 0)
        return { ok: false, status: 409, message: 'รายงานนี้ถูกสร้างแล้ว' }

      await conn.beginTransaction()

      const [infoRows] = await conn.query<RowDataPacket[]>(`
        SELECT e.evaluation_id, emp.emp_number, r.round_name
        FROM Evaluation e
        JOIN Employee emp ON e.employee_id = emp.employee_id
        JOIN EvalRound r ON e.round_id = r.round_id
        WHERE e.evaluation_id = ?
      `, [evaluation_id])
      if (infoRows.length === 0) throw new Error('ไม่พบข้อมูลประเมิน')

      const { emp_number, round_name } = infoRows[0]
      const safeRound = round_name.replace(/[^a-zA-Z0-9ก-๙]/g, '_')
      const fileName = `${emp_number}-${safeRound}.pdf`
      const storageDir = path.join(process.cwd(), 'storage', 'reports')
      if (!fs.existsSync(storageDir)) fs.mkdirSync(storageDir, { recursive: true })
      const filePath = path.join(storageDir, fileName)

      const doc = new PDFDocument()
      const writeStream = fs.createWriteStream(filePath)
      doc.pipe(writeStream)

      const fontPath = path.join(process.cwd(), 'fonts', 'THSarabunNew.ttf')
      if (fs.existsSync(fontPath)) {
        doc.registerFont('TH', fontPath)
        doc.font('TH')
      } else doc.font('Times-Roman')

      const [evalRows] = await conn.query<RowDataPacket[]>(`
        SELECT e.evaluation_id, e.status,
               emp.emp_number, u.name AS employee_name,
               r.round_name, r.start_date, r.end_date
        FROM Evaluation e
        JOIN Employee emp ON e.employee_id = emp.employee_id
        JOIN Users u ON emp.user_id = u.user_id
        JOIN EvalRound r ON e.round_id = r.round_id
        WHERE e.evaluation_id = ?
      `, [evaluation_id])
      const [scoreRows] = await conn.query<RowDataPacket[]>(`
        SELECT gi.item_name, gi.weight, gi.max_score,
               es.score_value, es.comment
        FROM EvaluationScore es
        JOIN GradeItem gi ON es.item_id = gi.item_id
        WHERE es.evaluation_id = ?
      `, [evaluation_id])
      const info = evalRows[0]
      if (!info) throw new Error('ไม่พบข้อมูล Evaluation')

      doc.fontSize(18).text('Employee Evaluation Report', { align: 'center' })
      doc.moveDown()
      doc.fontSize(12)
      doc.text(`Employee ID: ${info.emp_number}`)
      // doc.text(`Employee Name: ${info.employee_name}`)
      doc.text(`Evaluation Round: ${info.round_name}`)
      // doc.text(`Period: ${info.start_date} to ${info.end_date}`)
      doc.text(`Evaluation Status: ${info.status}`)
      doc.moveDown()
      doc.fontSize(14).text('Score Details', { underline: true })
      doc.moveDown(0.5)
      scoreRows.forEach((s: any, i: number) => {
        doc.text(`${i + 1}. ${s.item_name}`)
        doc.text(`   Weight: ${s.weight}  Max Score: ${s.max_score}`)
        doc.text(`   Score: ${s.score_value ?? '-'}  Comment: ${s.comment ?? '-'}`)
        doc.moveDown(0.5)
      })
      doc.moveDown()
      // doc.text(`Report generated by: ${creator}`)
      doc.text(`Generated on: ${new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}`)
      doc.end()
      await new Promise<void>(r => writeStream.on('finish', r))

      const attachment_id = await attachmentRepo.create({ file: `storage/reports/${fileName}`, type: 'pdf', name: fileName })
      const report_id = await reportRepo.insert({ evaluation_id, attachment_id, filters })

      await conn.query(`
        UPDATE EvalRound r
        JOIN Evaluation e ON e.round_id = r.round_id
        SET r.status = 'active'
        WHERE e.evaluation_id = ?
      `, [evaluation_id])

      await conn.commit()
      return { ok: true, status: 201, report_id }
    } catch (err: any) {
      await conn.rollback()
      return { ok: false, status: 500, message: err.message }
    } finally {
      conn.release()
    }

    
  },

  async sendReports({ report_id, scope, expire_at }) {
    const conn = await getConnection()
    try {
      await conn.beginTransaction()

      // --- 1. ดึงข้อมูลอีเมล Lead + Employee จากรายงาน --- //
      const [rows] = await conn.query<RowDataPacket[]>(`
        SELECT 
          e.evaluation_id,
          u_emp.email AS emp_email,
          u_lead.email AS lead_email
        FROM Report r
        JOIN Evaluation e ON r.evaluation_id = e.evaluation_id
        JOIN Employee emp ON e.employee_id = emp.employee_id
        JOIN Department d ON emp.department_id = d.department_id
        JOIN Users u_emp ON emp.user_id = u_emp.user_id
        JOIN Users u_lead ON d.lead_id = u_lead.user_id
        WHERE r.report_id = ?
      `, [report_id])

      if (rows.length === 0)
        throw new Error('Report not found or missing recipient data')

      const emp_email = rows[0].emp_email
      const lead_email = rows[0].lead_email
      const recipients = [emp_email, lead_email]

      // --- 2. บันทึก ShareGrant สำหรับทั้งคู่ --- //
      for (const email of recipients) {
        await conn.query(
          `INSERT INTO ShareGrant (report_id, recipient, scope, expire_at)
          VALUES (?, ?, ?, ?)`,
          [report_id, email, scope || 'internal', expire_at || '2025-12-31']
        )
      }

      // --- 3. บันทึก ReadReceipt สำหรับ HR/Lead --- //
      await conn.query(
        `INSERT INTO ReadReceipt (report_id, user_role)
        VALUES (?, 'hr'), (?, 'lead')`,
        [report_id, report_id]
      )

      // --- 4. ปิดรอบประเมิน --- //
      await conn.query(`
        UPDATE EvalRound 
        SET status = 'closed' 
        WHERE round_id = (
          SELECT e.round_id 
          FROM Evaluation e 
          JOIN Report r ON r.evaluation_id = e.evaluation_id 
          WHERE r.report_id = ?
          LIMIT 1
        )
      `, [report_id])

      // --- 5. อัปเดตสถานะ Evaluation เป็น approved --- //
      await conn.query(`
        UPDATE Evaluation 
        SET status = 'approved'
        WHERE evaluation_id = (
          SELECT evaluation_id FROM Report WHERE report_id = ?
        )
      `, [report_id])

      await conn.commit()
      return { ok: true, status: 200, message: `Report sent & evaluation approved` }

    } catch (err: any) {
      await conn.rollback()
      return { ok: false, status: 500, message: err.message }
    } finally {
      conn.release()
    }
  },



  /* ============================
     NOTIFICATION MANAGEMENT
  ============================ */

  async addNotification(params: {
    round_id?: number | null
    recipients: string
    event: string
    channel?: string
    status?: 'pending' | 'sent' | 'failed'
  }) {
    const conn = await getConnection()
    const sysRepo = new NotifyModel(conn)
    try {
      const id = await sysRepo.addNotification({
        round_id: params.round_id ?? null,
        recipients: params.recipients,
        event: params.event,
        channel: params.channel ?? 'system',
        status: params.status ?? 'pending'
      })
      return { ok: true, notify_id: id }
    } catch (err) {
      console.error('SystemController.addNotification error:', err)
      return { ok: false, message: 'Failed to insert notification' }
    } finally {
      conn.release()
    }
  },

  /** ดึง 3 รายการแจ้งเตือนล่าสุดของผู้ใช้ */
  async getRecentNotifications(recipient: string) {
    const conn = await getConnection()
    const sysRepo = new NotifyModel(conn)
    try {
      const rows = await sysRepo.getNotifications(recipient)
      return { ok: true, data: rows }
    } catch (err) {
      console.error('SystemController.getRecentNotifications error:', err)
      return { ok: false, message: 'Failed to fetch notifications' }
    } finally {
      conn.release()
    }
  }
,
  /** อัปเดตสถานะเป็น sent */
   async markAsSent(notify_id: number) {
    const conn = await getConnection()
    const sysRepo = new NotifyModel(conn)
    try {
      await sysRepo.markNotificationAsSent(notify_id)
      return { ok: true }
    } catch (err) {
      console.error('SystemController.markAsSent error:', err)
      return { ok: false, message: 'Failed to update notification' }
    } finally {
      conn.release()
    }
  }
,
  /** trigger เตือนมินิรีวิว */
   async triggerMiniReview(round_id: number) {
    const conn = await getConnection()
    const sysRepo = new NotifyModel(conn)
    try {
      await sysRepo.notifyMiniReview(round_id)
      console.log(`Mini-review reminder queued for round ${round_id}`)
      return { ok: true }
    } catch (err) {
      console.error('SystemController.triggerMiniReview error:', err)
      return { ok: false, message: 'Failed to queue mini-review notification' }
    } finally {
      conn.release()
    }
  }

,



//อ่านรีพอร์ต
async listReadReceipts(round_id: number) {
    const conn = await getConnection()
    const repo = new ReadReceiptModel(conn)

    try {
      const data = await repo.listReadReceipts(round_id)
      return { ok: true, status: 200, data }
    } finally {
      conn.release()
    }
  },






//ส่วน auditLog
async listAuditLogs() {
  const conn = await getConnection()
  const repo = new AuditLogModel(conn)
  try {
    const data = await repo.findAll()
    return { ok: true, status: 200, data }
  } finally {
    conn.release()
  }
},

async addAuditLog(log: any) {
  const conn = await getConnection()
  const repo = new AuditLogModel(conn)
  try {
    await repo.insert(log)
    return { ok: true, status: 200, message: 'เพิ่ม Audit Log สำเร็จ' }
  } finally {
    conn.release()
  }
}





  // async listNotifications(session?: any) {
  //   const conn = await getConnection()
  //   try {
  //     const role = session?.user?.role?.toLowerCase()
  //     const email = session?.user?.email
  //     const notifyRepo = new NotifyModel(conn)
  //     const all = await notifyRepo.all()
  //     let data = []

  //     if (role === 'hr') data = all
  //     else if (role === 'lead')
  //       data = all.filter(n => n.recipients === 'lead' || n.recipients === email)
  //     else data = all.filter(n => n.recipients === email)

  //     return NextResponse.json({ ok: true, data })
  //   } catch (err: any) {
  //     return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
  //   } finally {
  //     conn.release()
  //   }
  // },

  // async createNotification(req: Request) {
  //   const conn = await getConnection()
  //   const notifyRepo = new NotifyModel(conn)
  //   try {
  //     const body = await req.json()
  //     const id = await notifyRepo.create({
  //       round_id: body.round_id ?? null,
  //       channel: body.channel ?? null,
  //       recipients: body.recipients ?? null,
  //       status: body.status ?? 'pending',
  //       event: body.event ?? null,
  //     })
  //     return NextResponse.json({ ok: true, id })
  //   } catch (err: any) {
  //     return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
  //   } finally {
  //     conn.release()
  //   }
  // },

  // async updateNotifyStatus(req: Request, { params }: { params: { id: string } }) {
  //   const conn = await getConnection()
  //   const notifyRepo = new NotifyModel(conn)
  //   try {
  //     const id = Number(params.id)
  //     const { status } = await req.json()
  //     if (!['pending', 'sent', 'failed'].includes(status))
  //       return NextResponse.json({ ok: false, error: 'Invalid status' }, { status: 400 })
  //     const updated = await notifyRepo.updateStatus(id, status)
  //     if (!updated)
  //       return NextResponse.json({ ok: false, error: 'Not found' }, { status: 404 })
  //     return NextResponse.json({ ok: true })
  //   } catch (err: any) {
  //     return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
  //   } finally {
  //     conn.release()
  //   }
  // },

  //   async createMiniReview(round_id: number) {
  //           const conn = await getConnection()
  //           const notifyRepo = new NotifyModel(conn)
  //           try {
  //               const id = await notifyRepo.create({
  //               round_id,
  //               channel: 'system',
  //               recipients: 'lead',
  //               status: 'pending',
  //               event: 'mini_review',
  //               })
  //               return NextResponse.json({ ok: true, id })
  //           } catch (err: any) {
  //               return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
  //           } finally {
  //               conn.release()
  //           }
  //           },




}
