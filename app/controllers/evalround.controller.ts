import { NextResponse } from 'next/server';
import { EvalRoundModel } from '../models/round.model';


export const EvalRoundController = {
    async createRound(
        name: string,
        status: 'draft' | 'active' | 'closed',
        description: string | null,
        start_date: string | null,
        end_date: string | null,
        created_by: number,
        currentRole?: string
        ) {
        if (currentRole?.toLowerCase() !== 'hr') {
            return { ok: false, status: 403, message: 'Forbidden: HR only' };
        }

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
            name: name.trim(),
            status,
            description,
            start_date,
            end_date,
            created_by,
            })


        return {
            ok: true,
            status: 201,
            message: 'Evaluation round created',
            round_id: id,
        };
    },



    async listRounds() {
        try {
        const rows = await EvalRoundModel.listRounds()
        return { ok: true, status: 200, data: rows }
        } catch (err) {
        console.error('List rounds error:', err)
        return { ok: false, status: 500, message: 'Failed to load evaluation rounds' }
        }
    },


}


