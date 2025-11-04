import { getConnection } from '../lib/db'
import { EvalRoundModel } from '../models/round.model'
import { GradeModel } from '../models/grade.model'
import { EvaluationModel } from '../models/evaluation.model'
import { DepartmentModel } from '../models/ิbkk/department.model'
import { UserController } from './user.controller'
import { AttendanceModel } from '../models/attendance.model'

export const EvaluationController = {
  async createBulkEvaluation({
    department_id,
    round_id,
    schema_id,
    max_score,
  }: {
    department_id: number
    round_id: number
    schema_id: number
    max_score?: number
  }) {
    const conn = await getConnection()
    try {
      await conn.beginTransaction()

      // ตรวจสอบรอบประเมิน
      const round = await EvalRoundModel.findRound(conn, round_id)
      if (!round) throw new Error('ไม่พบรอบการประเมิน')
      if (round.status !== 'draft') throw new Error('รอบนี้ไม่อยู่ในสถานะ draft')

      // ตรวจสอบ schema
      const schema = await GradeModel.getSchemaWithItems(conn, schema_id)
      if (!schema) throw new Error('ไม่พบแบบประเมิน')
      if (!schema.items?.length) throw new Error('แบบประเมินนี้ไม่มีหัวข้อ')

      // ตรวจสอบแผนกและหัวหน้า
      const dept = await DepartmentModel.findDepartmentById(conn, department_id)
      if (!dept?.lead_id) throw new Error('ไม่พบหัวหน้าแผนก')
      const lead_id = dept.lead_id

      // ดึงรายชื่อพนักงานในแผนก (ไม่ใช้ connection เพราะมาจาก controller อื่น)
      const employees = await UserController.getActiveEmployeesByDepartment(department_id)
      const filtered = employees.filter(e => e.employee_id !== lead_id)
      if (filtered.length === 0) throw new Error('ไม่มีพนักงานให้ประเมิน')

      if (max_score) {
        await GradeModel.updateMaxScore(conn, schema_id, max_score)
      }

      // สร้างใบประเมินแต่ละพนักงาน
      let count = 0
      for (const emp of filtered) {
        const evaluation_id = await EvaluationModel.createOne(conn, {
          employee_id: emp.employee_id,
          evaluator_id: lead_id,
          round_id,
          schema_id,
        })
        await GradeModel.insertScores(conn, evaluation_id, schema.items)
        count++
      }

      await EvalRoundModel.updateStatus(conn, round_id, 'active')
      await conn.commit()

      return { ok: true, createdCount: count }
    } catch (err: any) {
      await conn.rollback()
      return { ok: false, message: err.message }
    } finally {
      conn.release()
    }
  },

  async listEvaluations(userId: number, role: string) {
    const conn = await getConnection()
    try {
      const rows = await EvaluationModel.listEvaluations(conn, userId, role)
      return rows
    } catch (err: any) {
      return { ok: false, message: err.message }
    } finally {
      conn.release()
    }
  },

  async recalculateAll(round_id: number | null = null) {
    const conn = await getConnection()
    try {
      return await EvaluationModel.recalculateAll(conn, round_id)
    } catch (err: any) {
      return { ok: false, message: err.message }
    } finally {
      conn.release()
    }
  },

  async finalizeGradeProcess(mode: 'fixed' | 'curve', userId: number) {
    const conn = await getConnection()
    try {
      await conn.beginTransaction()
      const result = await EvaluationModel.finalizeGrades(conn, mode, userId)
      await conn.commit()
      return result
    } catch (err: any) {
      await conn.rollback()
      return { ok: false, message: err.message }
    } finally {
      conn.release()
    }
  },


  /** บันทึกคะแนนการประเมิน */
  async updateScores(evaluation_id: number, scores: any[]) {
    const conn = await getConnection()
    try {
      await conn.beginTransaction()

      await EvaluationModel.updateScores(conn, evaluation_id, scores)

      await conn.commit()
      return { ok: true, status: 200, message: 'บันทึกคะแนนสำเร็จ' }
    } catch (err: any) {
      await conn.rollback()
      return { ok: false, status: 500, message: err.message }
    } finally {
      conn.release()
    }
  },

    /** ดึงสรุปการเข้าออกงานของพนักงานตามรอบล่าสุด */
  async getAttendanceSummaryAuto(empId: number) {
    const conn = await getConnection()
    try {
      const result = await AttendanceModel.getAttendanceSummaryAuto(conn, empId)
      return {
        ok: true,
        status: 200,
        data: result,
      }
    } catch (err: any) {
      return {
        ok: false,
        status: 500,
        message: err.message,
      }
    } finally {
      conn.release()
    }
  },


  /** ดึงรายละเอียดการประเมินพร้อมคะแนน */
  async getEvaluationDetail(evaluation_id: number) {
    const conn = await getConnection()
    try {
      const result = await EvaluationModel.getEvaluationDetail(conn, evaluation_id)
      if (!result.evaluation) {
        return { ok: false, status: 404, message: 'ไม่พบข้อมูลการประเมิน' }
      }

      return {
        ok: true,
        status: 200,
        data: result,
      }
    } catch (err: any) {
      return {
        ok: false,
        status: 500,
        message: err.message,
      }
    } finally {
      conn.release()
    }
  },


  async getMyResults(user_id: number) {
    const conn = await getConnection()
    try {
      const data = await EvaluationModel.getMyResults(conn, user_id)
      return data
    } finally {
      conn.release()
    }
  },




}
