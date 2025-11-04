import type { PoolConnection, RowDataPacket } from 'mysql2/promise'

export const AttendanceModel = {
  async summary(connection: PoolConnection, start: string, end: string) {
    const [rows] = await connection.query<RowDataPacket[]>(`
      SELECT 
        e.employee_id,
        u.name,
        SUM(t.status = 'present')  AS present_days,
        SUM(t.status = 'late')     AS late_days,
        SUM(t.status = 'absent')   AS absent_days,
        SUM(t.status = 'leave')    AS leave_days,
        COUNT(*) AS total_records,
        ROUND(SUM(t.status = 'present') / COUNT(*) * 100, 2) AS attendance_rate
      FROM TimeSystem t
      JOIN Employee e ON t.employee_id = e.employee_id
      JOIN Users u ON e.user_id = u.user_id
      WHERE t.date BETWEEN ? AND ?
      GROUP BY e.employee_id, u.name
    `, [start, end])
    return rows
  },

 async getAttendanceSummaryAuto(connection: PoolConnection, empId: number) {
  // หาช่วงวันที่จากรอบประเมินล่าสุด
  const [evalRows] = await connection.query<RowDataPacket[]>(`
    SELECT start_date, end_date
    FROM EvalRound r
    JOIN Evaluation e ON e.round_id = r.round_id
    WHERE e.employee_id = ?
    ORDER BY r.end_date DESC
    LIMIT 1
  `, [empId])

  let start: string | undefined
  let end: string | undefined

  if (evalRows.length > 0) {
    start = evalRows[0].start_date
    end = evalRows[0].end_date
  } else {
    const [empRows] = await connection.query<RowDataPacket[]>(`
      SELECT start_date FROM Employee WHERE employee_id = ?
    `, [empId])
    start = empRows[0]?.start_date
    end = new Date().toISOString().slice(0, 10)
  }

  if (!start) start = '2025-10-01'
  if (!end) end = new Date().toISOString().slice(0, 10)

  console.log('>>> empId:', empId, 'start:', start, 'end:', end)

  let [rows] = await connection.query<RowDataPacket[]>(`
    SELECT 
      e.employee_id,
      u.name,
      SUM(t.status = 'present')  AS present_days,
      SUM(t.status = 'late')     AS late_days,
      SUM(t.status = 'absent')   AS absent_days,
      SUM(t.status = 'leave')    AS leave_days,
      COUNT(*) AS total_records,
      ROUND(SUM(t.status = 'present') / COUNT(*) * 100, 2) AS attendance_rate
    FROM TimeSystem t
    JOIN Employee e ON t.employee_id = e.employee_id
    JOIN Users u ON e.user_id = u.user_id
    WHERE t.date BETWEEN ? AND ?
      AND e.employee_id = ?
    GROUP BY e.employee_id, u.name
  `, [start, end, empId])

  // ถ้าไม่เจอข้อมูลให้ fallback ไปใช้ช่วงข้อมูลจริงใน TimeSystem
  if (rows.length === 0) {
    const [latest] = await connection.query<RowDataPacket[]>(`
      SELECT MIN(date) AS min_date, MAX(date) AS max_date
      FROM TimeSystem
      WHERE employee_id = ?
    `, [empId])

    const fallbackStart = latest[0]?.min_date || '2025-10-01'
    const fallbackEnd = latest[0]?.max_date || new Date().toISOString().slice(0, 10)
    console.log('Fallback to:', fallbackStart, fallbackEnd)

    ;[rows] = await connection.query<RowDataPacket[]>(`
      SELECT 
        e.employee_id,
        u.name,
        SUM(t.status = 'present')  AS present_days,
        SUM(t.status = 'late')     AS late_days,
        SUM(t.status = 'absent')   AS absent_days,
        SUM(t.status = 'leave')    AS leave_days,
        COUNT(*) AS total_records,
        ROUND(SUM(t.status = 'present') / COUNT(*) * 100, 2) AS attendance_rate
      FROM TimeSystem t
      JOIN Employee e ON t.employee_id = e.employee_id
      JOIN Users u ON e.user_id = u.user_id
      WHERE t.date BETWEEN ? AND ?
        AND e.employee_id = ?
      GROUP BY e.employee_id, u.name
    `, [fallbackStart, fallbackEnd, empId])
  }

  return rows
}


  

  
}
