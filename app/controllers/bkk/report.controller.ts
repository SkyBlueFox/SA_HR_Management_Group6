import { getConnection } from '../lib/db'
import type { RowDataPacket } from 'mysql2/promise'
import { ReportModel } from '../models/report.model'
import { AttachmentModel } from '../models/attachment.model'
import { ReadReceiptModel } from '../models/readreceipt.model'
import { ShareGrantModel } from '../models/sharegrant.model'
import fs from 'fs'
import path from 'path'
import PDFDocument from "pdfkit/js/pdfkit.standalone.js";

export const ReportController = {


    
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

      // --- 2. บันทึก ShareGrant สำหรับทั้งคู่ --- //
      const recipients = [emp_email, lead_email]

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

      await conn.commit()
      return { ok: true, status: 200, message: `Report sent to Lead & Employee` }
    } catch (err: any) {
      await conn.rollback()
      return { ok: false, status: 500, message: err.message }
    } finally {
      conn.release()
    }
  },


    async listReports() {
    const conn = await getConnection()
    try {
      const data = await ReportModel.listAll(conn)
      return { ok: true, status: 200, data }
    } catch (err) {
      return { ok: false, status: 500, message: err.message }
    } finally {
      conn.release()
    }
  },

  async downloadReport(report_id, role) {
    const conn = await getConnection()
    try {
      await conn.beginTransaction()

      const report = await ReportModel.getFilePath(conn, report_id)
      if (!report) return { ok: false, status: 404, message: 'Report not found' }

      const fullPath = path.join(process.cwd(), report.file_path)
      if (!fs.existsSync(fullPath))
        return { ok: false, status: 404, message: 'File not found' }

      // เก็บประวัติการเปิดดู
      await ReadReceiptModel.insert(conn, report_id, role)
      await conn.commit()

      const buffer = fs.readFileSync(fullPath)
      return {
        ok: true,
        status: 200,
        buffer,
        fileName: report.file_name,
        contentType: 'application/pdf',
      }
    } catch (err) {
      await conn.rollback()
      return { ok: false, status: 500, message: err.message }
    } finally {
      conn.release()
    }
  },

//   async generateReport(evaluation_id: number, filters: any, creator: string) {
//     const conn = await getConnection()
//     try {
//       await conn.beginTransaction()

//       // --- 1. เตรียมโฟลเดอร์เก็บไฟล์ --- //
//       const storageDir = path.join(process.cwd(), 'storage', 'reports')
//       if (!fs.existsSync(storageDir)) fs.mkdirSync(storageDir, { recursive: true })

//       const fileName = `report_eval_${evaluation_id}_${Date.now()}.pdf`
//       const filePath = path.join(storageDir, fileName)
//       console.log('📄 สร้างรายงานที่:', filePath)

//       // --- 2. สร้าง PDF --- //
//       const doc = new PDFDocument()
//       const writeStream = fs.createWriteStream(filePath)
//       doc.pipe(writeStream)

//       const fontPath = path.join(process.cwd(), 'fonts', 'THSarabunNew.ttf')
//       if (fs.existsSync(fontPath)) {
//         doc.registerFont('Custom', fontPath)
//         doc.font('Custom')
//       } else {
//         console.warn('⚠️ ไม่พบฟอนต์ ใช้ Times-Roman แทน')
//         doc.font('Times-Roman')
//       }

//       doc.fontSize(18).text('Evaluation Summary Report', { align: 'center' })
//       doc.moveDown()
//       doc.fontSize(12).text(`Evaluation ID: ${evaluation_id}`)
//       doc.text(`Generated by: ${creator}`)
//       doc.text(`Date: ${new Date().toLocaleString('th-TH')}`)
//       doc.moveDown()
//       doc.text('This is a placeholder report for demonstration purposes.')
//       doc.end()

//       // ✅ ต้องรอจนไฟล์เขียนเสร็จจริงและดัก error ด้วย
//       await new Promise<void>((resolve, reject) => {
//         writeStream.on('finish', resolve)
//         writeStream.on('error', reject)
//       })

//       // --- 3. บันทึก Attachment --- //
//       const attachment_id = await AttachmentModel.create(conn, {
//         meta: { file: `storage/reports/${fileName}`, type: 'pdf', name: fileName },
//       })

//       // --- 4. บันทึก Report --- //
//       const report_id = await ReportModel.insert(conn, {
//         evaluation_id,
//         attachment_id,
//         filters: filters ? JSON.stringify(filters) : null,
//       })

//       await conn.commit()
//       console.log('✅ สร้างรายงานสำเร็จ:', report_id)
//       return { ok: true, status: 201, message: 'Report generated', report_id }
//     } catch (err: any) {
//       await conn.rollback()
//       console.error('❌ PDF generate error:', err)
//       return { ok: false, status: 500, message: err.message }
//     } finally {
//       conn.release()
//     }
//   },



async generateReport(evaluation_id: number, filters: any, creator: string) {
  const conn = await getConnection()
  try {
    // 🔹 ตรวจว่ามีรายงานของ evaluation นี้แล้วหรือยัง
    const [exists] = await conn.query<RowDataPacket[]>(`
      SELECT report_id FROM Report WHERE evaluation_id = ?
    `, [evaluation_id])

    if (exists.length > 0)
      return { ok: false, status: 409, message: 'รายงานสำหรับรอบประเมินนี้ถูกสร้างไว้แล้ว' }

    await conn.beginTransaction()

    // --- ดึงข้อมูลพนักงานและรอบประเมินเพื่อใช้ตั้งชื่อไฟล์ --- //
    const [infoRows] = await conn.query<RowDataPacket[]>(`
      SELECT e.evaluation_id, emp.emp_number, r.round_name
      FROM Evaluation e
      JOIN Employee emp ON e.employee_id = emp.employee_id
      JOIN EvalRound r ON e.round_id = r.round_id
      WHERE e.evaluation_id = ?
    `, [evaluation_id])

    if (infoRows.length === 0)
      throw new Error('ไม่พบข้อมูลประเมิน')

    const { emp_number, round_name } = infoRows[0]
    const safeRound = round_name.replace(/[^a-zA-Z0-9ก-๙]/g, '_')
    const fileName = `${emp_number}-${safeRound}.pdf`

    // --- 1. สร้าง PDF --- //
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
} else {
  console.warn('⚠️ THSarabunNew.ttf not found, fallback to Times')
  doc.font('Times-Roman')
}


    // --- ดึงข้อมูลผลประเมิน --- //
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

    // --- Write PDF content --- //
        doc.fontSize(18).text('Employee Evaluation Report', { align: 'center' })
        doc.moveDown()
        doc.fontSize(12)
        doc.text(`Employee ID: ${info.emp_number}`)
        doc.text(`Employee Name: ${info.employee_name}`)
        doc.text(`Evaluation Round: ${info.round_name}`)
        doc.text(`Period: ${info.start_date} to ${info.end_date}`)
        doc.text(`Evaluation Status: ${info.status}`)
        doc.moveDown()

        doc.fontSize(14).text('Score Details', { underline: true })
        doc.moveDown(0.5)
        doc.fontSize(12)
        scoreRows.forEach((s: any, i: number) => {
        doc.text(`${i + 1}. ${s.item_name}`)
        doc.text(`   Weight: ${s.weight}  Max Score: ${s.max_score}`)
        doc.text(`   Score: ${s.score_value ?? '-'}  Comment: ${s.comment ?? '-'}`)
        doc.moveDown(0.5)
        })

        doc.moveDown()
        doc.fontSize(12).text(`Report generated by: ${creator}`)
        doc.fontSize(12).text(`Report generated by: ${creator}`)
        doc.text(`Generated on: ${new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}`)
        doc.end()


    await new Promise<void>(resolve => writeStream.on('finish', () => resolve()))

    // --- 2. บันทึก Attachment --- //
    const attachment_id = await AttachmentModel.create(conn, {
      meta: { file: `storage/reports/${fileName}`, type: 'pdf', name: fileName },
    })

    // --- 3. บันทึก Report --- //
    const report_id = await ReportModel.insert(conn, {
      evaluation_id,
      attachment_id,
      filters: filters ? JSON.stringify(filters) : null,
    })

    // --- 4. อัปเดตสถานะรอบประเมินเป็น active --- //
    await conn.query(`
    UPDATE EvalRound r
    JOIN Evaluation e ON e.round_id = r.round_id
    SET r.status = 'active'
    WHERE e.evaluation_id = ?
    `, [evaluation_id])


    await conn.commit()
    return { ok: true, status: 201, message: 'สร้างรายงานสำเร็จ', report_id }

  } catch (err: any) {
    await conn.rollback()
    console.error('PDF generate error:', err)
    return { ok: false, status: 500, message: err.message }
  } finally {
    conn.release()
  }
}



}
