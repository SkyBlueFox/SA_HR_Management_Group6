import { getConnection } from '../lib/db'
import { DashboardModel } from '../models/dashboard.model'

export const DashboardController = {
  async getSummary() {
    const conn = await getConnection()
    try {
      const summary = await DashboardModel.getSummary(conn)
      return summary
    } finally {
      conn.release()
    }
  },
}
