import { getConnection } from '../lib/db'
import { EvaluationModel, EvalRoundModel, GradeModel } from '../models/evaluation.model'
import { UserModel, EmployeeModel, DepartmentModel } from '../models/hr.model'
import { AttendanceModel } from '../models/operations.model'

export const EvaluationController = {
  /** =========================
   *  สร้างใบประเมินแบบกลุ่ม
   *  ========================= */
  // async createBulkEvaluation({ department_id, round_id, schema_id, max_score }: {
  //   department_id: number
  //   round_id: number
  //   schema_id: number
  //   max_score?: number
  // }) {
  //   const conn = await getConnection()
  //   const evalRepo = new EvaluationModel(conn)
  //   const roundRepo = new EvalRoundModel(conn)
  //   const gradeRepo = new GradeModel(conn)
  //   const deptRepo = new DepartmentModel(conn)
  //   const userRepo = new UserModel(conn)

  //   try {
  //     await conn.beginTransaction()

  //     // ตรวจสอบรอบประเมิน
  //     const round = await roundRepo.findById(round_id)
  //     if (!round || round.status !== 'draft')
  //       throw new Error('ไม่พบรอบการประเมินหรือสถานะไม่ถูกต้อง')


  //     // ตรวจสอบ Schema
  //     const schema = await gradeRepo.getSchemaWithItems(schema_id)
  //     if (!schema) throw new Error('ไม่พบแบบประเมิน')
  //     if (!schema.items?.length) throw new Error('แบบประเมินนี้ไม่มีหัวข้อ')

  //     // ตรวจสอบแผนกและหัวหน้า
  //     const dept = await deptRepo.findDepartmentById(department_id)
  //     if (!dept?.lead_id) throw new Error('ไม่พบหัวหน้าแผนก')
  //     const lead_id = dept.lead_id

  //     // ดึงรายชื่อพนักงานในแผนก
  //     const employees = await userRepo.findActiveEmployeesByDepartment(department_id)
  //     const filtered = employees.filter(e => e.employee_id !== lead_id)
  //     if (!filtered.length) throw new Error('ไม่มีพนักงานให้ประเมิน')

  //     // อัปเดตคะแนนเต็ม (ถ้ามี)
  //     if (max_score) await gradeRepo.updateMaxScore(schema_id, max_score)

  //     // สร้างใบประเมินแต่ละพนักงาน
  //     for (const emp of filtered) {
  //       const evaluation_id = await evalRepo.createOne({
  //         employee_id: emp.employee_id,
  //         evaluator_id: lead_id,
  //         round_id,
  //         schema_id,
  //       })
  //       await gradeRepo.insertScores(evaluation_id, schema.items)
  //     }

  //     await roundRepo.updateStatus(round_id, 'active')
  //     await conn.commit()

  //     return { ok: true, createdCount: employees.length, message: 'สร้างใบประเมินสำเร็จ' }

  //   } catch (err: any) {
  //     await conn.rollback()
  //     return { ok: false, message: err.message }
  //   } finally {
  //     conn.release()
  //   }
  // },

  //ปรับ1
  async createBulkEvaluation({
    department_id,
    round_id,
    schema_id,
    max_score,
    all_departments = false,
  }: {
    department_id?: number
    round_id: number
    schema_id: number
    max_score?: number
    all_departments?: boolean
  }) {
    const conn = await getConnection()
    const evalRepo = new EvaluationModel(conn)
    const roundRepo = new EvalRoundModel(conn)
    const gradeRepo = new GradeModel(conn)
    const deptRepo = new DepartmentModel(conn)
    const userRepo = new UserModel(conn)

    try {
      await conn.beginTransaction()

      // ตรวจสอบรอบประเมิน
      const round = await roundRepo.findById(round_id)
      if (!round || round.status !== 'draft')
        throw new Error('ไม่พบรอบการประเมินหรือสถานะไม่ถูกต้อง')

      // ตรวจสอบ Schema
      const schema = await gradeRepo.getSchemaWithItems(schema_id)
      if (!schema) throw new Error('ไม่พบแบบประเมิน')
      if (!schema.items?.length) throw new Error('แบบประเมินนี้ไม่มีหัวข้อ')

     //สร้างทุกแผนก
      const departments = all_departments
        ? await deptRepo.Departments()
        : [{ department_id }]

      let totalCreated = 0

      // วนสร้างใบประเมินตามแผนก
      for (const dept of departments) {
        const d = await deptRepo.findDepartmentById(dept.department_id)
        if (!d?.lead_id) continue
        const lead_id = d.lead_id

        const employees = await userRepo.findActiveEmployeesByDepartment(dept.department_id)
        const filtered = employees.filter(e => e.employee_id !== lead_id)
        if (!filtered.length) continue

        if (max_score) await gradeRepo.updateMaxScore(schema_id, max_score)

        for (const emp of filtered) {
          const evaluation_id = await evalRepo.createOne({
            employee_id: emp.employee_id,
            evaluator_id: lead_id,
            round_id,
            schema_id,
          })
          await gradeRepo.insertScores(evaluation_id, schema.items)
          totalCreated++
        }
      }

      // เปิดสถานะรอบหลังสร้างครบ
      await roundRepo.updateStatus(round_id, 'active')
      await conn.commit()

      return { ok: true, createdCount: totalCreated, message: 'สร้างใบประเมินสำเร็จ' }
    } catch (err: any) {
      await conn.rollback()
      return { ok: false, message: err.message }
    } finally {
      conn.release()
    }
  },




  /** =========================
   *  แสดงรายการใบประเมิน
   *  ========================= */
  async listEvaluations(userId: number, role: string) {
    const conn = await getConnection()
    const evalRepo = new EvaluationModel(conn)
    try {
      return await evalRepo.list(userId, role)
    } finally {
      conn.release()
    }
  },

  /** =========================
   *  บันทึกคะแนน
   *  ========================= */
  async updateScores(evaluation_id: number, scores: any[], comment?: string) {
    const conn = await getConnection()
    const evalRepo = new EvaluationModel(conn)
    try {
      await conn.beginTransaction()
      await evalRepo.updateScores(evaluation_id, scores, comment)
      await conn.commit()
      return { ok: true, message: 'บันทึกคะแนนสำเร็จ' }
    } catch (err: any) {
      await conn.rollback()
      return { ok: false, message: err.message }
    } finally {
      conn.release()
    }
  },


  /** =========================
   *  ดึงรายละเอียดใบประเมิน
   *  ========================= */
  async getEvaluationDetail(evaluation_id: number) {
    const conn = await getConnection()
    const evalRepo = new EvaluationModel(conn)
    try {
      const result = await evalRepo.getDetail(evaluation_id)
      if (!result.evaluation)
        return { ok: false, status: 404, message: 'ไม่พบข้อมูลการประเมิน' }
      return { ok: true, data: result }
    } finally {
      conn.release()
    }
  },

  /** =========================
   *  ผลการประเมินของตนเอง
   *  ========================= */
  async getMyResults(user_id: number) {
    const conn = await getConnection()
    const evalRepo = new EvaluationModel(conn)
    try {
      return await evalRepo.getMyResults(user_id)
    } finally {
      conn.release()
    }
  },


  async getScoreSummary(evaluation_id?: number) {
    const conn = await getConnection()
    const evalRepo = new EvaluationModel(conn)
    try {
      const data = await evalRepo.getScoreSummary(evaluation_id)
      return { ok: true, data }
    } catch (err: any) {
      console.error('getScoreSummary error:', err)
      return { ok: false, message: err.message }
    } finally {
      conn.release()
    }
  },

  /** =========================
   *  คำนวณคะแนนรวมใหม่
   *  ========================= */
  async recalculateAll(round_id?: number) {
    const conn = await getConnection()
    const evalRepo = new EvaluationModel(conn)
    try {
      return await evalRepo.recalcAll(round_id)
    } finally {
      conn.release()
    }
  },

  /** =========================
   *  ปิดรอบประเมิน (สรุปเกรด)
   *  ========================= */
  // async finalizeGradeProcess(mode: 'fixed' | 'curve', userId: number) {
  //   const conn = await getConnection()
  //   const evalRepo = new EvaluationModel(conn)
  //   try {
  //     await conn.beginTransaction()
  //     const result = await evalRepo.finalize(mode, userId)
  //     await conn.commit()
  //     return result
  //   } catch (err: any) {
  //     await conn.rollback()
  //     return { ok: false, message: err.message }
  //   } finally {
  //     conn.release()
  //   }
  // },


   async finalizeGradeProcess(mode: string, author: number, results: any[]) {
    const conn = await getConnection()
    const repo = new EvaluationModel(conn)

    try {
      await conn.beginTransaction()

      // --- 1. อัปเดต grade ของแต่ละใบประเมิน ---
      for (const r of results) {
        await repo.updateGrade(r.employee_id, r.grade, r.total_score)
      }

      // --- 2. บันทึก snapshot ---
      await repo.saveSnapshot(mode, author)

      await conn.commit()
      return { ok: true, message: 'อัปเดตผลตัดเกรดและบันทึก snapshot สำเร็จ' }
    } catch (err) {
      await conn.rollback()
      throw err
    } finally {
      conn.release()
    }
  },

  /** =========================
   *  ดึงข้อมูลเข้าออกงานอัตโนมัติ
   *  ========================= */
  async getAttendanceSummaryAuto(empId: number) {
    const conn = await getConnection()
    const attendanceRepo = new AttendanceModel(conn)
    try {
      const data = await attendanceRepo.getAttendanceSummaryAuto(empId)
      return { ok: true, data }
    } finally {
      conn.release()
    }
  },

  /** =========================
   *  การจัดการรอบประเมิน
   *  ========================= */
  // async createRound(name: string, start_date: string | null, end_date: string | null, status: 'draft' | 'active' | 'closed', description: string | null) {
  //   const conn = await getConnection()
  //   const roundRepo = new EvalRoundModel(conn)
  //   try {
  //     if (!name?.trim()) return { ok: false, status: 400, message: 'Missing round name' }
  //     if (!status) return { ok: false, status: 400, message: 'Missing round status' }

  //     const exists = await roundRepo.findActive()
  //     if (status === 'active' && exists)
  //       return { ok: false, status: 409, message: 'มีรอบ active อยู่แล้ว' }

  //     const id = await roundRepo.create({
  //       round_name: name.trim(),
  //       status,
  //       description,
  //       start_date,
  //       end_date,
  //     })
  //     return { ok: true, round_id: id }
  //   } finally {
  //     conn.release()
  //   }
  // },

async createRound(
  name: string,
  start_date: string | null,
  end_date: string | null,
  deadline: string | null,
  grace: number | null,
  grading_mode: 'fixed' | 'curve',
  params: string | null,
  status: 'draft' | 'active' | 'closed',
  description: string | null
) {
  const conn = await getConnection()
  const roundRepo = new EvalRoundModel(conn)

  try {
    // --- ตรวจสอบข้อมูลพื้นฐาน ---
    if (!name?.trim())
      return { ok: false, status: 400, message: 'Missing round name' }
    if (!status)
      return { ok: false, status: 400, message: 'Missing round status' }

    // ป้องกันเปิด active ซ้ำ
    const exists = await roundRepo.findActive()
    if (status === 'active' && exists)
      return { ok: false, status: 409, message: 'มีรอบ active อยู่แล้ว' }

    // --- สร้างรอบใหม่ ---
    const id = await roundRepo.create({
      round_name: name.trim(),
      start_date,
      end_date,
      deadline,
      grace: grace ?? 0,
      grading_mode: grading_mode || 'fixed',
      params: params || null,
      status,
      description
    })

    return { ok: true, round_id: id, status: 200 }
  } catch (err) {
    console.error('createRound error:', err)
    return { ok: false, status: 500, message: 'Database error' }
  } finally {
    conn.release()
  }
},




  async listRounds(status?: string) {
    const conn = await getConnection()
    const roundRepo = new EvalRoundModel(conn)
    try {
      return await roundRepo.list(status)
    } finally {
      conn.release()
    }
  },

  /** =========================
   *  การจัดการ Schema เกณฑ์คะแนน
   *  ========================= */
  async ensureDefaultSchema() {
    const conn = await getConnection()
    const gradeRepo = new GradeModel(conn)
    try {
      const latest = await gradeRepo.getLatestSchema()
      if (latest) return latest.schema_id

      const id = await gradeRepo.createSchema('Default', 'Auto-generated', 'v1')
      await gradeRepo.addItems(id, [
        { item_name: 'Performance', weight: 60 },
        { item_name: 'Behavior', weight: 40 },
        { item_name: 'Attendance', weight: 0 },
      ])
      return id
    } finally {
      conn.release()
    }
  },

  async listSchemas() {
    const conn = await getConnection()
    const gradeRepo = new GradeModel(conn)
    try {
      const rows = await gradeRepo.getLatestSchema()
      return rows ? [rows] : []
    } finally {
      conn.release()
    }
  },


   async createSchemaWithItems(data: {
    items: { item_name: string; weight: number; max_score?: number }[]
  }) {
    const conn = await getConnection()
    const gradeRepo = new GradeModel(conn)
    try {
      if (!data.items?.length)
        throw new Error('ไม่มีหัวข้อสำหรับ schema')

      const schema = await gradeRepo.getLatestSchema()
      if (!schema) throw new Error('ไม่พบ schema')

      await gradeRepo.addItems(schema.schema_id, data.items)
      return { ok: true, message: 'เพิ่มหัวข้อ schema สำเร็จ' }
    } finally {
      conn.release()
    }
  },
}
