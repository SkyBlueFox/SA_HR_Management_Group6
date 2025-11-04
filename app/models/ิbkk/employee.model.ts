import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise'

export type EmployeeRow = RowDataPacket & {
  employee_id: number
  user_id: number
  emp_number: string | null
  position: string | null
  phone: string | null
  education: string | null
  skills: string | null
  start_date: string | null
  status: 'pending' | 'active' | 'inactive'
  department_id: number | null
  attachment_id: number | null
}

export const EmployeeModel = {
  async getEmployeeByUserId(connection: PoolConnection, user_id: number) {
    const [rows]: any = await connection.query(
      'SELECT * FROM Employee WHERE user_id = ?',
      [user_id]
    )
    return rows[0] || null
  },

  async ensureEmpNumber(connection: PoolConnection, user_id: number, emp_number: string | null) {
    if (emp_number) return emp_number

    const [[row]]: any = await connection.query(`
      SELECT CONCAT('EMP', LPAD(COALESCE(MAX(CAST(SUBSTRING(emp_number, 4) AS UNSIGNED)) + 1, 1), 3, '0')) AS nextNum 
      FROM Employee
    `)

    const newEmpNumber = row.nextNum
    await connection.query(
      'UPDATE Employee SET emp_number = ? WHERE user_id = ?',
      [newEmpNumber, user_id]
    )
    return newEmpNumber
  },

  async updateEmployee(connection: PoolConnection, user_id: number, data: any) {
    const [result] = await connection.query<ResultSetHeader>(
      `UPDATE Employee 
       SET position = ?, phone = ?, education = ?, skills = ?, start_date = ?, 
           department_id = ?, attachment_id = ?, status = 'active'
       WHERE user_id = ?`,
      [
        data.position,
        data.phone,
        data.education,
        data.skills,
        data.start_date,
        data.department_id,
        data.attachment_id,
        user_id,
      ]
    )
    return result
  },

  async upsertAttachment(connection: PoolConnection, existingId: number | null, meta: any): Promise<number> {
    if (existingId) {
      await connection.query(
        `UPDATE Attachment SET meta = ?, updated_at = NOW() WHERE attachment_id = ?`,
        [JSON.stringify(meta), existingId]
      )
      return existingId
    } else {
      const [res] = await connection.query<ResultSetHeader>(
        `INSERT INTO Attachment (meta) VALUES (?)`,
        [JSON.stringify(meta)]
      )
      return res.insertId
    }
  },

  async logUpdate(connection: PoolConnection, user_id: number) {
    await connection.query(
      `INSERT INTO AuditLog (entity, action, actor, updated_id)
       VALUES ('employee', 'update', 'HR', ?)`,
      [user_id]
    )
  },

  async terminateEmployee(connection: PoolConnection, employee_id: number, reason: string, date: string) {
  await connection.beginTransaction()
  try {
    await connection.query(
      `INSERT INTO TerminationRecord (employee_id, reason, terminated_date)
       VALUES (?, ?, ?)`,
      [employee_id, reason, date]
    )

    await connection.query(
      `UPDATE Employee 
       SET status='inactive'
       WHERE employee_id=?`,
      [employee_id]
    )

    await connection.commit()
    return { ok: true }
  } catch (err) {
    await connection.rollback()
    throw err
  }
},

async getEmployment(conn, id) {
    const [rows] = await conn.query(`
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
