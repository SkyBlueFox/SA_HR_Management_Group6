import { getConnection } from '../lib/db'
import { DashboardModel } from '../models/dashboard.model'

export const DashboardController = {
  async getSummary() {
    const conn = await getConnection()
    try {
      await conn.beginTransaction()
      const d = await DashboardModel.getSummary(conn)
      await conn.commit()

      // คืนค่าในรูปแบบที่ frontend ใช้
      const data = [
        { k: 'ทีมทั้งหมด', v: d.teams },
        { k: 'คงค้างรีวิว', v: d.pendingReviews },
        { k: 'ครบกำหนดสัปดาห์นี้', v: d.dueThisWeek },
        { k: 'รีวิวเสร็จเดือนนี้', v: d.completedThisMonth },
      ]

      return { ok: true, data }
    } catch (err: any) {
      await conn.rollback()
      console.error('Dashboard summary error:', err)
      return { ok: false, message: 'Dashboard query failed' }
    } finally {
      conn.release()
    }
  },
}
