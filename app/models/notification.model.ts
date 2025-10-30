import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { conn } from '../lib/db';

export type NotifyLogRow = RowDataPacket & {
  notify_id: number;
  round_id: number | null;
  channel: string | null;
  recipients: string | null;
  status: 'pending' | 'sent' | 'failed';
  event: string | null;
  sent_at: string;
};

export type PublicNotify = Pick<
  NotifyLogRow,
  'notify_id' | 'round_id' | 'channel' | 'recipients' | 'status' | 'event' | 'sent_at'
>;

export function toPublic(n: NotifyLogRow): PublicNotify {
  const { notify_id, round_id, channel, recipients, status, event, sent_at } = n;
  return { notify_id, round_id, channel, recipients, status, event, sent_at };
}

export const NotifyModel = {
  async all(): Promise<PublicNotify[]> {
    const [rows] = await conn.query<NotifyLogRow[]>(
      'SELECT * FROM NotifyLog ORDER BY sent_at DESC'
    );
    return rows.map(toPublic);
  },

  async findById(id: number): Promise<PublicNotify | null> {
    const [rows] = await conn.query<NotifyLogRow[]>(
      'SELECT * FROM NotifyLog WHERE notify_id = ?',
      [id]
    );
    return rows[0] ? toPublic(rows[0]) : null;
  },

  async create(data: Omit<NotifyLogRow, 'notify_id' | 'sent_at'>): Promise<number> {
    const [res] = await conn.query<ResultSetHeader>(
      `INSERT INTO NotifyLog (round_id, channel, recipients, status, event)
       VALUES (?, ?, ?, ?, ?)`,
      [data.round_id, data.channel, data.recipients, data.status, data.event]
    );
    return res.insertId;
  },

  async updateStatus(id: number, status: 'pending' | 'sent' | 'failed'): Promise<boolean> {
    const [res] = await conn.query<ResultSetHeader>(
      `UPDATE NotifyLog SET status = ? WHERE notify_id = ?`,
      [status, id]
    );
    return res.affectedRows > 0;
  },
};
