import bcrypt from 'bcryptjs'
import fs from 'fs/promises'
import path from 'path'
import { getConnection } from '../lib/db'
import { UserModel, EmployeeModel, DepartmentModel } from '../models/hr.model'
import { EvaluationModel } from '../models/evaluation.model'

/* ===================================
   USER SECTION
=================================== */
export class HRController {
  // -------- USERS --------
  static async changePassword(userId: number, oldPw: string, newPw: string) {
    const conn = await getConnection()
    const repo = new UserModel(conn)
    try {
      const user = await repo.findById(userId)
      if (!user) return { ok: false, status: 404, message: 'ไม่พบผู้ใช้' }

      const valid = await bcrypt.compare(oldPw, user.password)
      if (!valid) return { ok: false, status: 401, message: 'รหัสผ่านเดิมไม่ถูกต้อง' }

      const hash = await bcrypt.hash(newPw, 10)
      await repo.updatePassword(userId, hash)
      return { ok: true, status: 200, message: 'เปลี่ยนรหัสผ่านสำเร็จ' }
    } finally {
      conn.release()
    }
  }

  static async registerUser(name: string, email: string, password: string, role: string) {
    const conn = await getConnection()
    const repo = new UserModel(conn)
    try {
      name = name.trim()
      email = email.trim()
      password = password.trim()
      role = role.trim()

      if (!name || !email || !password || !role)
        return { ok: false, status: 400, message: 'Missing fields' }

      const exists = await repo.findByEmail(email)
      if (exists) return { ok: false, status: 400, message: 'Email already registered' }

      await repo.createUser(name, email, password, role)
      return { ok: true, status: 201, message: `User ${role} registered successfully` }
    } finally {
      conn.release()
    }
  }

    static async listUsers({ role, departmentId, page, limit }) {
      const conn = await getConnection()
      const repo = new UserModel(conn)
      try {
        const users = await repo.findAll({ role, departmentId, page, limit })
        return users
      } finally {
        conn.release()
      }
    }

  static async getUserById(targetId: number, currentRole: string, currentUserId: number) {
    const conn = await getConnection()
    const repo = new UserModel(conn)
    try {
      if (!currentRole) return { ok: false, status: 401, message: 'Unauthorized' }
      const lower = currentRole.toLowerCase()

      if (['hr', 'lead'].includes(lower)) {
        const user = await repo.getUserWithDetails(targetId)
        return user
          ? { ok: true, status: 200, data: user }
          : { ok: false, status: 404, message: 'User not found' }
      }

      if (lower === 'employee' && Number(targetId) !== Number(currentUserId))
        return { ok: false, status: 403, message: 'Forbidden: not your profile' }

      const user = await repo.getUserWithDetails(targetId)
      return user
        ? { ok: true, status: 200, data: user }
        : { ok: false, status: 404, message: 'User not found' }
    } finally {
      conn.release()
    }
  }

  static async getActiveEmployeesByDepartment(department_id: number) {
    if (!department_id) throw new Error('ต้องระบุ department_id')
    const conn = await getConnection()
    const repo = new UserModel(conn)
    try {
      return await repo.findActiveEmployeesByDepartment(department_id)
    } finally {
      conn.release()
    }
  }

  /* ===================================
     EMPLOYEE SECTION
  =================================== */
  static async updateEmployeeProfile(user_id: number, fields: any, currentRole?: string) {
    const conn = await getConnection()
    const empRepo = new EmployeeModel(conn)
    try {
      const emp = await empRepo.getEmployeeByUserId(user_id)
      if (!emp) return { ok: false, status: 404, message: 'ไม่พบข้อมูลพนักงาน' }

      const emp_number = await empRepo.ensureEmpNumber(user_id, emp.emp_number)
      let attachment_id = emp.attachment_id

      // --- upload file if present ---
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
        attachment_id = await empRepo.upsertAttachment(emp.attachment_id, meta)
      }

      const data = {
        position: fields.position ?? emp.position,
        phone: fields.phone ?? emp.phone,
        education: fields.education ?? emp.education,
        skills: fields.skills ?? emp.skills,
        start_date: fields.start_date ?? emp.start_date,
        department_id: fields.department_id ?? emp.department_id,
        attachment_id,
      }

      await conn.beginTransaction()
      await empRepo.updateEmployee(user_id, data)
      await empRepo.logUpdate(user_id)
      await conn.commit()

      return { ok: true, status: 200, message: 'อัปเดตข้อมูลพนักงานสำเร็จ', emp_number }
    } catch (err) {
      await conn.rollback()
      throw err
    } finally {
      conn.release()
    }
  }

  static async terminateEmployee(employee_id: number, reason: string, terminated_date: string) {
    const conn = await getConnection()
    const empRepo = new EmployeeModel(conn)
    try {
      if (!employee_id || !reason || !terminated_date)
        return { ok: false, status: 400, message: 'ข้อมูลไม่ครบ' }

      await empRepo.terminateEmployee(employee_id, reason, terminated_date)
      return { ok: true, message: 'บันทึกการเลิกจ้างแล้ว' }
    } catch (err: any) {
      return { ok: false, message: err.message }
    } finally {
      conn.release()
    }
  }

  static async getEmployeeSummary(employee_id: number) {
    const conn = await getConnection()
    const empRepo = new EmployeeModel(conn)
    try {
      const employment = await empRepo.getEmployment(employee_id)
      const repo = new EvaluationModel(conn)
      const evals = await repo.getEvalHistory(employee_id)
      return { ok: true, status: 200, data: { employment, evals, career: [] } }
    } finally {
      conn.release()
    }
  }

  /* ===================================
     DEPARTMENT SECTION
  =================================== */
  static async createDepartment(name: string, lead_id: number | null) {
    const conn = await getConnection()
    const deptRepo = new DepartmentModel(conn)
    try {
      if (!name?.trim()) return { ok: false, status: 400, message: 'Missing department name' }

      const exists = await deptRepo.findByName(name)
      const lead_name = await deptRepo.findLeadNameById(lead_id)

      if (exists && (!exists.lead_id || !exists.lead_name)) {
        await deptRepo.updateDepartmentLead(exists.department_id, lead_id, lead_name)
        return { ok: true, status: 200, message: 'Lead assigned to existing department' }
      }

      if (exists) return { ok: false, status: 409, message: 'Department already exists' }

      const id = await deptRepo.createDepartment(name.trim(), lead_id, lead_name)
      return { ok: true, status: 201, message: 'Department created', department_id: id }
    } finally {
      conn.release()
    }
  }

  static async listDepartments() {
    const conn = await getConnection()
    const deptRepo = new DepartmentModel(conn)
    try {
      const rows = await deptRepo.listDepartments()
      return { ok: true, data: rows }
    } finally {
      conn.release()
    }
  }
}
