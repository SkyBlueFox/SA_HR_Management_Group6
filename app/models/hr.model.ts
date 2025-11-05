import bcrypt from 'bcryptjs'
import type { PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise'
import { BaseModel } from './base.model'
import type { UserRow } from '../types/user.types'


export class UserModel extends BaseModel<UserRow> {
  constructor(conn: PoolConnection) { super(conn) }


  async findAll({ role, departmentId, page = 1, limit = 50 }) {
    let sql = `
      SELECT
        u.user_id,
        u.name AS user_name,
        u.email,
        u.role,
        e.employee_id,
        e.emp_number,
        e.position,
        e.phone,
        e.status,
        d.department_id,
        d.department_name,
        ld.name AS lead_name
      FROM Users u
      LEFT JOIN Employee e ON e.user_id = u.user_id
      LEFT JOIN Department d ON e.department_id = d.department_id
      LEFT JOIN Users ld ON d.lead_id = ld.user_id
      WHERE 1=1
    `
    const params: any[] = []

    if (role) {
      sql += ' AND u.role = ?'
      params.push(role)
    }

    if (departmentId) {
      sql += ' AND d.department_id = ?'
      params.push(departmentId)
    }

    sql += ' ORDER BY u.user_id DESC LIMIT ? OFFSET ?'
    params.push(limit, (page - 1) * limit)

    const [rows] = await this.conn.query(sql, params)
    return rows
  }




  async findByEmail(email: string) {
    const rows = await this.q<UserRow[]>(`SELECT * FROM Users WHERE email = ? LIMIT 1`, [email])
    return rows[0] ?? null
  }

  async findById(id: number) {
    const rows = await this.q<UserRow[]>(`SELECT * FROM Users WHERE user_id = ?`, [id])
    return rows[0] ?? null
  }

  async findByEmailWithStatus(email: string) {
    const rows = await this.q<UserRow[]>(`
      SELECT u.*, e.status
      FROM Users u
      LEFT JOIN Employee e ON u.user_id = e.user_id
      WHERE u.email = ? LIMIT 1
    `, [email])
    return rows[0] ?? null
  }

  async createUser(name: string, email: string, password: string, role: string) {
    const hashed = await bcrypt.hash(password, 10)
    const resUser = await this.exec(
      `INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)`,
      [name, email, hashed, role]
    )

    const userId = resUser.insertId
    await this.exec(`
      INSERT INTO Employee 
        (user_id, emp_number, position, phone, education, skills, start_date, department_id, attachment_id)
       VALUES (?, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL)
    `, [userId])

    return { user_id: userId, name, email, role }
  }

  // async listUsers(roleFilter?: string, departmentId?: number) {
  //   let sql = `
  //     SELECT
  //       u.user_id,
  //       u.name AS user_name,
  //       u.email,
  //       u.role,
  //       e.employee_id,
  //       e.emp_number,
  //       e.position,
  //       e.phone,
  //       e.status,
  //       d.department_id,
  //       d.department_name,
  //       ld.name AS lead_name
  //     FROM Users u
  //     LEFT JOIN Employee e ON e.user_id = u.user_id
  //     LEFT JOIN Department d ON e.department_id = d.department_id
  //     LEFT JOIN Users ld ON d.lead_id = ld.user_id
  //     WHERE 1=1
  //   `
  //   const params: any[] = []
  //   if (roleFilter) { sql += ` AND u.role = ?`; params.push(roleFilter.toLowerCase()) }
  //   if (departmentId) { sql += ` AND d.department_id = ?`; params.push(departmentId) }

  //   sql += ` ORDER BY u.user_id`
  //   return await this.q<UserRow[]>(sql, params)
  // }

  async getUserWithDetails(userId: number) {
    const rows = await this.q<UserRow[]>(`
      SELECT 
        u.user_id,
        u.name,
        u.email,
        u.role,
        e.emp_number,
        e.position,
        e.phone,
        e.education,
        e.skills,
        e.start_date,
        d.department_id,
        d.department_name,
        ld.name AS lead_name
      FROM Users u
      LEFT JOIN Employee e ON u.user_id = e.user_id
      LEFT JOIN Department d ON e.department_id = d.department_id
      LEFT JOIN Users ld ON d.lead_id = ld.user_id
      WHERE u.user_id = ?
    `, [userId])
    return rows[0] ?? null
  }

  async updatePassword(id: number, hash: string) {
    const res = await this.exec(`UPDATE Users SET password = ? WHERE user_id = ?`, [hash, id])
    return res.affectedRows > 0
  }

  async findActiveEmployeesByDepartment(department_id: number) {
    return await this.q<UserRow[]>(`
      SELECT u.user_id AS employee_id, u.name, e.department_id
      FROM Users u
      JOIN Employee e ON u.user_id = e.user_id
      WHERE u.role = 'employee' AND e.status = 'active' AND e.department_id = ?
    `, [department_id])
  }
}


export class EmployeeModel extends BaseModel<RowDataPacket> {
  constructor(conn: PoolConnection) { super(conn) }

  async getEmployeeByUserId(user_id: number) {
    const rows = await this.q<RowDataPacket[]>(`SELECT * FROM Employee WHERE user_id = ?`, [user_id])
    return rows[0] || null
  }

  async ensureEmpNumber(user_id: number, emp_number: string | null) {
    if (emp_number) return emp_number
    const [[row]]: any = await this.conn.query(`
      SELECT CONCAT('EMP', LPAD(COALESCE(MAX(CAST(SUBSTRING(emp_number, 4) AS UNSIGNED)) + 1, 1), 3, '0')) AS nextNum 
      FROM Employee
    `)
    const newNum = row.nextNum
    await this.exec(`UPDATE Employee SET emp_number = ? WHERE user_id = ?`, [newNum, user_id])
    return newNum
  }

  async updateEmployee(user_id: number, data: any) {
    const res = await this.exec(
      `UPDATE Employee 
       SET position=?, phone=?, education=?, skills=?, start_date=?, department_id=?, attachment_id=?, status='active'
       WHERE user_id=?`,
      [data.position, data.phone, data.education, data.skills, data.start_date, data.department_id, data.attachment_id, user_id]
    )
    return res
  }

  async upsertAttachment(existingId: number | null, meta: any) {
    if (existingId) {
      await this.exec(`UPDATE Attachment SET meta=?, updated_at=NOW() WHERE attachment_id=?`, [JSON.stringify(meta), existingId])
      return existingId
    } else {
      const res = await this.exec(`INSERT INTO Attachment (meta) VALUES (?)`, [JSON.stringify(meta)])
      return res.insertId
    }
  }

  async logUpdate(user_id: number) {
    await this.exec(`INSERT INTO AuditLog (entity, action, actor, updated_id)
                     VALUES ('employee','update','HR',?)`, [user_id])
  }

  async terminateEmployee(employee_id: number, reason: string, date: string) {
    await this.conn.beginTransaction()
    try {
      await this.exec(`INSERT INTO TerminationRecord (employee_id, reason, terminated_date) VALUES (?,?,?)`,
        [employee_id, reason, date])
      await this.exec(`UPDATE Employee SET status='inactive' WHERE employee_id=?`, [employee_id])
      await this.conn.commit()
      return { ok: true }
    } catch (err) {
      await this.conn.rollback()
      throw err
    }
  }

  async getEmployment(id: number) {
    const rows = await this.q<RowDataPacket[]>(`
      SELECT e.employee_id, e.emp_number, u.name, u.email, 
             d.department_name, ld.name AS lead_name, e.start_date, e.contract_type
      FROM Employee e
      JOIN Users u ON e.user_id = u.user_id
      LEFT JOIN Department d ON e.department_id = d.department_id
      LEFT JOIN Users ld ON d.lead_id = ld.user_id
      WHERE e.employee_id = ?
    `, [id])
    return rows[0] || null
  }
}


export class DepartmentModel extends BaseModel<RowDataPacket> {
  constructor(conn: PoolConnection) { super(conn) }

  async createDepartment(name: string, lead_id: number | null, lead_name: string | null) {
    const res = await this.exec(
      `INSERT INTO Department (department_name, lead_id, lead_name) VALUES (?, ?, ?)`,
      [name, lead_id, lead_name]
    )
    return res.insertId
  }

  async findByName(name: string) {
    const rows = await this.q<RowDataPacket[]>(`SELECT * FROM Department WHERE department_name = ?`, [name])
    return rows[0] || null
  }

  async findDepartmentById(id: number) {
    const rows = await this.q<RowDataPacket[]>(`SELECT * FROM Department WHERE department_id = ? LIMIT 1`, [id])
    return rows[0] || null
  }

  async findLeadNameById(lead_id: number | null) {
    if (!lead_id) return null
    const rows = await this.q<RowDataPacket[]>(`SELECT name FROM Users WHERE user_id = ?`, [lead_id])
    return rows.length ? rows[0].name : null
  }

  async updateDepartmentLead(department_id: number, lead_id: number | null, lead_name: string | null) {
    const res = await this.exec(
      `UPDATE Department SET lead_id=?, lead_name=? WHERE department_id=?`,
      [lead_id, lead_name, department_id]
    )
    return res.affectedRows > 0
  }

  async listDepartments() {
  return await this.q<RowDataPacket[]>(`
    SELECT department_id, department_name FROM Department ORDER BY department_id
  `)
}
//for use dept_id 
async Departments() {
  const [rows] = await this.conn.query<RowDataPacket[]>(`
    SELECT department_id FROM Department ORDER BY department_id
  `)
  return rows
}


}


export class ShareGrantModel extends BaseModel<RowDataPacket> {
  constructor(conn: PoolConnection) { super(conn) }

  async insert({ report_id, recipient, scope, expire_at }: any) {
    const res = await this.exec(
      `INSERT INTO ShareGrant (report_id, recipient, scope, expire_at)
       VALUES (?, ?, ?, ?)`,
      [report_id, recipient, scope, expire_at]
    )
    return res.insertId
  }
}
