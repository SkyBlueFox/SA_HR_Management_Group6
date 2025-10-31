import type { PoolConnection, ResultSetHeader } from 'mysql2/promise'

export const ShareGrantModel = {
  async insert(conn: PoolConnection, { report_id, recipient, scope, expire_at }: any) {
    const [res] = await conn.query<ResultSetHeader>(
      `INSERT INTO ShareGrant (report_id, recipient, scope, expire_at)
       VALUES (?, ?, ?, ?)`,
      [report_id, recipient, scope, expire_at]
    )
    return res.insertId
  },
}
