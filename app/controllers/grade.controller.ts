import { GradeModel } from '../models/grade.model';

export const GradeController = {

  async createSchemaWithItems(data: {
    schema_name: string;
    description?: string;
    version?: string;
    items?: {
      item_name: string;
      description?: string;
      weight: number;
      max_score?: number;
    }[];
  }) {
    const { schema_name, description, version, items } = data;
    if (!schema_name) throw new Error('ต้องระบุชื่อแบบประเมิน');

    const schemaId = await GradeModel.createSchema(schema_name, description, version);
    if (Array.isArray(items) && items.length > 0) {
      await GradeModel.addItems(schemaId, items);
    }
    return await GradeModel.getSchemaWithItems(schemaId);
  },

  async listSchemas(status?: string) {
    const schemas = await GradeModel.listAll(status)
    return schemas.map(s => ({
      schema_id: s.schema_id,
      schema_name: s.schema_name,
      description: s.description,
      version: s.version,
      status: s.status,
      created_at: s.created_at
    }))
  },


};
