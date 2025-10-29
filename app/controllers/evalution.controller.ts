import { EvalRoundModel } from '../models/round.model';
import { GradeModel } from '../models/grade.model';
import { EvaluationModel } from '../models/evaluation.model';
import { DepartmentModel } from '../models/department.model';

import { UserController } from './user.controller'

export const EvaluationController = {
 
    async createBulkEvaluation({
    department_id,
    round_id,
    schema_id,
    max_score
  }: {
    department_id: number
    round_id: number
    schema_id: number
    max_score?: number
  }) {
    // ตรวจสอบรอบ
    const round = await EvalRoundModel.findRound(round_id)
    if (!round) throw new Error('ไม่พบรอบการประเมิน')
    if (round.status !== 'draft') throw new Error('รอบนี้ไม่อยู่ในสถานะ draft')

    // ดึง schema
    const schema = await GradeModel.getSchemaWithItems(schema_id)
    if (!schema) throw new Error('ไม่พบแบบประเมิน')
    if (!schema.items?.length) throw new Error('แบบประเมินนี้ไม่มีหัวข้อ')

    const dept = await DepartmentModel.findDepartmentById(department_id)
    if (!dept?.lead_id) throw new Error('ไม่พบหัวหน้าแผนก')
    const lead_id = dept.lead_id

    const employees = await UserController.getActiveEmployeesByDepartment(department_id)
    const filtered = employees.filter(e => e.employee_id !== lead_id)
    if (filtered.length === 0) throw new Error('ไม่มีพนักงานให้ประเมิน')


    if (max_score) {
      await GradeModel.updateMaxScore(schema_id, max_score)
    }

    // Loop สร้างใบประเมิน
    let count = 0
    for (const emp of employees) {
      const evaluation_id = await EvaluationModel.createOne({
        employee_id: emp.employee_id,
        evaluator_id: lead_id,
        round_id,
        schema_id
      })
      await GradeModel.insertScores(evaluation_id, schema.items)
      count++
    } await EvalRoundModel.updateStatus(round_id, 'active')

    return { ok: true, createdCount: count }
  },

    async listEvaluations(userId: number, role: string) {
        return await EvaluationModel.listEvaluations(userId, role)
    },

    

};
