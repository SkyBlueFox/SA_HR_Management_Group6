import { getConnection } from '../lib/db'
import { GradeModel } from '../models/grade.model'

export const GradeController = {
  /** ตรวจสอบหรือสร้าง schema เริ่มต้น */
  async ensureDefaultSchema() {
    const conn = await getConnection()
    try {
      const allSchemas = await GradeModel.listAll(conn)
      if (allSchemas.length === 0) {
        const schemaId = await GradeModel.createSchema(
          conn,
          'Default',
          'ระบบสร้างให้อัตโนมัติ',
          'v1'
        )

        await GradeModel.addItems(conn, schemaId, [
          { item_name: 'Performance', weight: 60, max_score: 5 },
          { item_name: 'Behavior', weight: 40, max_score: 5 },
          { item_name: 'Attendance', weight: 0, max_score: 5 },
        ])
        return schemaId
      }
      return allSchemas[0].schema_id
    } finally {
      conn.release()
    }
  },

  /** อัปเดตน้ำหนักหรือคะแนนเต็มของ schema ล่าสุด */
  async createSchemaWithItems(data: {
    items: { item_name: string; weight: number; max_score?: number }[]
  }) {
    const conn = await getConnection()
    try {
      if (!Array.isArray(data.items) || data.items.length === 0)
        throw new Error('ไม่มีข้อมูลหัวข้อให้แก้ไข')

      const schema = await GradeModel.getLatestSchema(conn)
      if (!schema) throw new Error('ไม่พบแบบประเมินในระบบ')

      await GradeModel.updateItemsBulk(conn, schema.schema_id, data.items)
      return await GradeModel.getSchemaWithItems(conn, schema.schema_id)
    } finally {
      conn.release()
    }
  },

  /** แสดงรายการ schema ทั้งหมด */
  async listSchemas(status?: string) {
    const conn = await getConnection()
    try {
      const schemas = await GradeModel.listAll(conn, status)
      return schemas.map(s => ({
        schema_id: s.schema_id,
        schema_name: s.schema_name,
        version: s.version,
        status: s.status,
        created_at: s.created_at,
      }))
    } finally {
      conn.release()
    }
  },



}

