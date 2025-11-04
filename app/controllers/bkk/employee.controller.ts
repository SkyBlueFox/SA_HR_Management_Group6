import path from 'path'
import fs from 'fs/promises'
import { getConnection } from '../lib/db'
import { EmployeeModel } from '../models/employee.model'
import { EvaluationModel } from '../models/evaluation.model'

export const EmployeeController = {
  async updateProfile(user_id: number, fields: any, currentRole?: string) {
    const conn = await getConnection()
    try {
      const emp = await EmployeeModel.getEmployeeByUserId(conn, user_id)
      if (!emp)
        return { ok: false, status: 404, message: 'ไม่พบข้อมูลพนักงาน' }

      const emp_number = await EmployeeModel.ensureEmpNumber(conn, user_id, emp.emp_number)

      let attachment_id = emp.attachment_id
      const file = fields.attachment

      if (file) {
        const uploadDir = path.join(process.cwd(), 'storage', 'attachments')
        await fs.mkdir(uploadDir, { recursive: true })

        const fileName = `${Date.now()}-${file.name}`
        const filePath = path.join(uploadDir, fileName)
        const buffer = Buffer.from(await file.arrayBuffer())
        await fs.writeFile(filePath, buffer)

        const meta = {
          file_name: file.name,
          file_path: `/storage/attachments/${fileName}`,
          file_type: file.type,
          size: file.size,
          related_entity: 'employee',
          related_id: user_id,
          uploaded_by: currentRole,
        }

        attachment_id = await EmployeeModel.upsertAttachment(conn, emp.attachment_id, meta)
      }

      const data = {
        position: fields.position || emp.position,
        phone: fields.phone || emp.phone,
        education: fields.education || emp.education,
        skills: fields.skills || emp.skills,
        start_date: fields.start_date || emp.start_date,
        department_id: fields.department_id || emp.department_id,
        attachment_id,
      }

      await conn.beginTransaction()
      await EmployeeModel.updateEmployee(conn, user_id, data)
      await EmployeeModel.logUpdate(conn, user_id)
      await conn.commit()

      return {
        ok: true,
        status: 200,
        message: 'อัปเดตข้อมูลพนักงานสำเร็จ',
        emp_number,
      }
    } catch (err) {
      await conn.rollback()
      throw err
    } finally {
      conn.release()
    }
  },

  // ยกเลิกสัญญา (เลิกจ้าง)
  async handleTerminate(req: Request) {
    const conn = await getConnection()
    try {
      const { employee_id, reason, terminated_date } = await req.json()
      if (!employee_id || !reason || !terminated_date)
        return Response.json({ ok: false, message: 'ข้อมูลไม่ครบ' }, { status: 400 })

      await conn.beginTransaction()
      await EmployeeModel.terminateEmployee(conn, employee_id, reason, terminated_date)
      await conn.commit()

      return Response.json({ ok: true, message: 'บันทึกการเลิกจ้างแล้ว' })
    } catch (e: any) {
      await conn.rollback()
      return Response.json({ ok: false, message: e.message }, { status: 500 })
    } finally {
      conn.release()
    }
  },

  async getSummary(employee_id: number) {
    const conn = await getConnection()
    try {
      await conn.beginTransaction()
      const employment = await EmployeeModel.getEmployment(conn, employee_id)
      const evals = await EvaluationModel.getEvalHistory(conn, employee_id)
      await conn.commit()
      return { ok: true, status: 200, data: { employment, evals, career: [] } }
    } catch (err: any) {
      await conn.rollback()
      return { ok: false, status: 500, message: err.message }
    } finally {
      conn.release()
    }
  },
}
