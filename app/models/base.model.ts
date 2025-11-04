import type { PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise'

export abstract class BaseModel<T extends RowDataPacket> {
  constructor(protected readonly conn: PoolConnection) {}

  protected async q<R extends RowDataPacket[]>(sql: string, params?: any[]): Promise<R> {
    const [rows] = await this.conn.query<R>(sql, params)
    return rows
  }

  protected async exec(sql: string, params?: any[]): Promise<ResultSetHeader> {
    const [res] = await this.conn.execute<ResultSetHeader>(sql, params)
    return res
  }
}
