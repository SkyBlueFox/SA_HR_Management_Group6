import { EvalRoundModel } from '../models/round.model';


export const EvalRoundController = {
    async createRound(
        name: string,
        start_date: string | null,
        end_date: string | null,
        status: 'draft' | 'active' | 'closed',
        description: string | null,
        ) {
   
        if (!name?.trim()) {
            return { ok: false, status: 400, message: 'Missing round name' };
        }
        if (!status) {
            return { ok: false, status: 400, message: 'Missing round status' };
        }

        const exists = await EvalRoundModel.findActiveRound();
        if (status === 'active' && exists) {
            return {
            ok: false,
            status: 409,
            message: 'There is already an active evaluation round',
            };
        }

        const id = await EvalRoundModel.createRound({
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
        };
    },



   async listRounds(status?: string) {
    const rounds = await EvalRoundModel.listAll(status)
    return rounds.map(r => ({
      round_id: r.round_id,
      round_name: r.round_name,
      start_date: r.start_date,
      end_date: r.end_date,
      description: r.description,
      status: r.status,
      created_at: r.created_at
    }))
  },


}


