import { NextResponse } from 'next/server';
import { NotifyModel } from '../models/notification.model';

export const NotificationController = {
   async list(session?: any) {
    const role = session?.user?.role?.toLowerCase();
    const userId = session?.user?.user_id;
    const userEmail = session?.user?.email;

    if (!['hr', 'lead', 'employee'].includes(role)) {
      return NextResponse.json({ ok: false, error: 'forbidden', role }, { status: 403 });
    }

    const all = await NotifyModel.all();

    let data;
    if (role === 'hr') {
      data = all; // HR ดูได้ทุกคน
    } else if (role === 'lead') {
      data = all.filter(n => n.recipients === 'lead' || n.recipients === userEmail);
    } else {
      data = all.filter(n => n.recipients === userEmail);
    }

    return NextResponse.json({ ok: true, data });
  },

  async create(req: Request) {
    try {
      const body = await req.json();
      const id = await NotifyModel.create({
        round_id: body.round_id ?? null,
        channel: body.channel ?? null,
        recipients: body.recipients ?? null,
        status: body.status ?? 'pending',
        event: body.event ?? null,
      });
      return NextResponse.json({ ok: true, id });
    } catch (err) {
      return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
  },

  async createMiniReview(round_id: number) {
    try {
      const id = await NotifyModel.create({
        round_id,
        channel: 'system',
        recipients: 'lead',
        status: 'pending',
        event: 'mini_review',
      });
      return NextResponse.json({ ok: true, id });
    } catch (err) {
      return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
  },

  async updateStatus(req: Request, { params }: { params: { id: string } }) {
    try {
      const id = Number(params.id);
      const { status } = await req.json();
      if (!['pending', 'sent', 'failed'].includes(status))
        return NextResponse.json({ ok: false, error: 'Invalid status' }, { status: 400 });

      const updated = await NotifyModel.updateStatus(id, status);
      if (!updated)
        return NextResponse.json({ ok: false, error: 'Not found' }, { status: 404 });

      return NextResponse.json({ ok: true });
    } catch (err) {
      return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
  },
};