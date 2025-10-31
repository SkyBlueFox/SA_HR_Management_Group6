import { GradeModel } from '../models/grade.model'

export const GradeController = {
  /** ตรวจสอบหรือสร้าง schema เริ่มต้น */
  async ensureDefaultSchema() {
    const allSchemas = await GradeModel.listAll()
    if (allSchemas.length === 0) {
      const schemaId = await GradeModel.createSchema(
        'Default Evaluation Schema',
        'ระบบสร้างให้อัตโนมัติ',
        'v1'
      )
      await GradeModel.addItems(schemaId, [
        { item_name: 'Performance', weight: 60, max_score: 5 },
        { item_name: 'Behavior', weight: 40, max_score: 5 },
        { item_name: 'Attendance', weight: 0, max_score: 5 },
      ])
      return schemaId
    }
    return allSchemas[0].schema_id
  },
  
  async createSchemaWithItems(data: {
    items: { item_name: string; weight: number; max_score?: number }[]
  }) {
    if (!Array.isArray(data.items) || data.items.length === 0)
      throw new Error('ไม่มีข้อมูลหัวข้อให้แก้ไข')
    const schema = await GradeModel.getLatestSchema()
    if (!schema) throw new Error('ไม่พบแบบประเมินในระบบ')

    await GradeModel.updateItemsBulk(schema.schema_id, data.items)

    return await GradeModel.getSchemaWithItems(schema.schema_id)
  },

  async listSchemas(status?: string) {
    const schemas = await GradeModel.listAll(status)
    return schemas.map(s => ({
      schema_id: s.schema_id,
      schema_name: s.schema_name,
      version: s.version,
      status: s.status,
      created_at: s.created_at,
    }))
  },
}
