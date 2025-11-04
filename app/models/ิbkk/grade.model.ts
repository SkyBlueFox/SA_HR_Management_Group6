import type { PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise'

// ---- Type definitions ---- //
export type GradeSchemaRow = RowDataPacket & {
  schema_id: number
  schema_name: string
  description: string | null
  version: string | null
  status: 'active' | 'inactive'
  created_at: string
}

export type GradeItemRow = RowDataPacket & {
  item_id: number
  schema_id: number
  item_name: string
  description: string | null
  weight: number
  max_score: number
  created_at: string
}

// ---- Model ---- //
export const GradeModel = {
  /** สร้าง Schema ใหม่ (ใช้ในระบบ initial เท่านั้น) */
  async createSchema(
    connection: PoolConnection,
    schema_name: string,
    description?: string,
    version?: string
  ) {
    const [res] = await connection.query<ResultSetHeader>(
      `INSERT INTO GradeSchema (schema_name, description, version)
       VALUES (?, ?, ?)`,
      [schema_name, description ?? null, version ?? null]
    )
    return res.insertId
  },

  /** เพิ่ม GradeItem ใหม่ (ใช้ตอน initial ครั้งแรกเท่านั้น) */
  async addItems(
    connection: PoolConnection,
    schemaId: number,
    items: {
      item_name: string
      description?: string
      weight: number
      max_score?: number
    }[]
  ): Promise<void> {
    if (!items.length) throw new Error('ไม่มีหัวข้อเกณฑ์ที่จะเพิ่ม')

    const values = items.map(i => [
      schemaId,
      i.item_name,
      i.description ?? null,
      i.weight,
      i.max_score ?? 5.0,
    ])

    await connection.query(
      `INSERT INTO GradeItem (schema_id, item_name, description, weight, max_score)
       VALUES ?`,
      [values]
    )
  },

  /** ดึง Schema และรายการหัวข้อทั้งหมด */
  async getSchemaWithItems(
    connection: PoolConnection,
    schemaId: number
  ): Promise<(GradeSchemaRow & { items: GradeItemRow[] }) | null> {
    const [schemaRows] = await connection.query<GradeSchemaRow[]>(
      `SELECT * FROM GradeSchema WHERE schema_id = ?`,
      [schemaId]
    )
    if (schemaRows.length === 0) return null

    const [itemRows] = await connection.query<GradeItemRow[]>(
      `SELECT * FROM GradeItem WHERE schema_id = ? ORDER BY item_id`,
      [schemaId]
    )

    return { ...schemaRows[0], items: itemRows }
  },

  /** ดึง Schema ล่าสุด (ตัวล่าสุดที่ active) */
  async getLatestSchema(connection: PoolConnection): Promise<GradeSchemaRow | null> {
    const [rows] = await connection.query<GradeSchemaRow[]>(
      `SELECT * FROM GradeSchema ORDER BY schema_id DESC LIMIT 1`
    )
    return rows[0] || null
  },

  /** อัปเดตน้ำหนักของหัวข้อเดี่ยว */
  async updateItemWeight(
    connection: PoolConnection,
    schema_id: number,
    item_name: string,
    newWeight: number
  ): Promise<void> {
    await connection.query(
      `UPDATE GradeItem SET weight = ? WHERE schema_id = ? AND item_name = ?`,
      [newWeight, schema_id, item_name]
    )
  },

  /** อัปเดตน้ำหนักของหลายหัวข้อพร้อมกัน */
  async updateItemsBulk(
    connection: PoolConnection,
    schema_id: number,
    items: { item_name: string; weight: number }[]
  ): Promise<void> {
    for (const it of items) {
      await connection.query(
        `UPDATE GradeItem SET weight = ? WHERE schema_id = ? AND item_name = ?`,
        [it.weight, schema_id, it.item_name]
      )
    }
  },

  /** อัปเดตคะแนนเต็มสูงสุดของ Schema */
  async updateMaxScore(connection: PoolConnection, schema_id: number, max_score: number) {
    await connection.query(
      `UPDATE GradeItem SET max_score = ? WHERE schema_id = ?`,
      [max_score, schema_id]
    )
  },

  /** ใช้ตอนสร้าง Evaluation เพื่อใส่คะแนนเริ่มต้น */
  async insertScores(connection: PoolConnection, evaluation_id: number, items: any[]) {
    if (!items?.length) return
    const values = items.map(it => [
      evaluation_id,
      it.item_id,
      null, // ยังไม่ให้คะแนน
      it.weight,
      null, // ไม่มี comment
    ])
    await connection.query(
      `INSERT INTO EvaluationScore (evaluation_id, item_id, score_value, weight, comment)
       VALUES ?`,
      [values]
    )
  },

  /** ดึง Schema ทั้งหมด */
  async listAll(connection: PoolConnection, status?: string): Promise<RowDataPacket[]> {
    let query = `SELECT * FROM GradeSchema`
    const params: any[] = []

    if (status) {
      query += ` WHERE status = ?`
      params.push(status)
    }

    query += ` ORDER BY created_at DESC`
    const [rows] = await connection.query<RowDataPacket[]>(query, params)
    return rows
  },
}
