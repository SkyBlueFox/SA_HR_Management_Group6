import type { PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise'

export type DepartmentRow = RowDataPacket & {
  department_id: number
  department_name: string
  lead_name: string | null
}

export type PublicDepartment = Pick<
  DepartmentRow,
  'department_id' | 'department_name' | 'lead_name'
>

export function toPublic(d: DepartmentRow): PublicDepartment {
  const { department_id, department_name, lead_name } = d
  return { department_id, department_name, lead_name }
}

export const DepartmentModel = {
  async createDepartment(
    connection: PoolConnection,
    name: string,
    lead_id: number | null,
    lead_name: string | null
  ) {
    const [res] = await connection.query<ResultSetHeader>(
      `INSERT INTO Department (department_name, lead_id, lead_name)
       VALUES (?, ?, ?)`,
      [name, lead_id, lead_name]
    )
    return res.insertId
  },

  async findByName(connection: PoolConnection, name: string) {
    const [rows]: any = await connection.query(
      'SELECT * FROM Department WHERE department_name = ?',
      [name]
    )
    return rows[0] || null
  },

  async findDepartmentById(connection: PoolConnection, department_id: number) {
    const [rows] = await connection.query<RowDataPacket[]>(
      `SELECT * FROM Department WHERE department_id = ? LIMIT 1`,
      [department_id]
    )
    return rows[0] || null
  },

  async findLeadNameById(connection: PoolConnection, lead_id: number | null): Promise<string | null> {
    if (!lead_id) return null
    const [rows]: any = await connection.query(
      'SELECT name FROM Users WHERE user_id = ?',
      [lead_id]
    )
    return rows.length ? rows[0].name : null
  },

  async updateDepartmentLead(
    connection: PoolConnection,
    department_id: number,
    lead_id: number | null,
    lead_name: string | null
  ) {
    const [res] = await connection.query<ResultSetHeader>(
      `UPDATE Department
       SET lead_id = ?, lead_name = ?
       WHERE department_id = ?`,
      [lead_id, lead_name, department_id]
    )
    return res.affectedRows > 0
  },

  async listDepartments(connection: PoolConnection) {
    const [rows]: any = await connection.query(`
      SELECT department_id, department_name
      FROM Department
      ORDER BY department_id
    `)
    return rows
  },
}
