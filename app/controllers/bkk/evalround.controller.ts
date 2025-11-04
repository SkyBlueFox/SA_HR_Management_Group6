import { getConnection } from '../lib/db'
import { EvalRoundModel } from '../models/round.model'

export const EvalRoundController = {
  async createRound(
    name: string,
    start_date: string | null,
    end_date: string | null,
    status: 'draft' | 'active' | 'closed',
    description: string | null
  ) {
    const conn = await getConnection()
    try {
      if (!name?.trim()) {
        return { ok: false, status: 400, message: 'Missing round name' }
      }
      if (!status) {
        return { ok: false, status: 400, message: 'Missing round status' }
      }

      const exists = await EvalRoundModel.findActiveRound(conn)
      if (status === 'active' && exists) {
        return {
          ok: false,
          status: 409,
          message: 'There is already an active evaluation round',
        }
      }

      const id = await EvalRoundModel.createRound(conn, {
        round_name: name.trim(),
        status,
        description,
        start_date,
        end_date,
      })

      return {
        ok: true,
        status: 201,
        message: 'Evaluation round created',
        round_id: id,
      }
    } catch (err: any) {
      return { ok: false, status: 500, message: err.message }
    } finally {
      conn.release()
    }
  },

  async listRounds(status?: string) {
    const conn = await getConnection()
    try {
      const rounds = await EvalRoundModel.listAll(conn, status)
      return rounds.map(r => ({
        round_id: r.round_id,
        round_name: r.round_name,
        start_date: r.start_date,
        end_date: r.end_date,
        description: r.description,
        status: r.status,
        created_at: r.created_at,
      }))
    } finally {
      conn.release()
    }
  },
}
