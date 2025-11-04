import type { PoolConnection } from 'mysql2/promise'

export const ReadReceiptModel = {
  async insert(conn: PoolConnection, reportId: number, role: string) {
    await conn.query(`
      INSERT INTO ReadReceipt (report_id, user_role)
      VALUES (?, ?)
    `, [reportId, role])
  },
}
