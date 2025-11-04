import { NextResponse } from 'next/server'
import { getConnection } from '../lib/db'
import { NotifyModel } from '../models/notification.model'

export const NotificationController = {
  async list(session?: any) {
    const conn = await getConnection()
    try {
      const role = session?.user?.role?.toLowerCase()
      const userId = session?.user?.user_id
      const userEmail = session?.user?.email

      if (!['hr', 'lead', 'employee'].includes(role)) {
        return NextResponse.json({ ok: false, error: 'forbidden', role }, { status: 403 })
      }

      const all = await NotifyModel.all(conn)

      let data
      if (role === 'hr') {
        data = all // HR ดูได้ทุกคน
      } else if (role === 'lead') {
        data = all.filter(n => n.recipients === 'lead' || n.recipients === userEmail)
      } else {
        data = all.filter(n => n.recipients === userEmail)
      }

      return NextResponse.json({ ok: true, data })
    } catch (err: any) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
    } finally {
      conn.release()
    }
  },

  async create(req: Request) {
    const conn = await getConnection()
    try {
      const body = await req.json()
      const id = await NotifyModel.create(conn, {
        round_id: body.round_id ?? null,
        channel: body.channel ?? null,
        recipients: body.recipients ?? null,
        status: body.status ?? 'pending',
        event: body.event ?? null,
      })
      return NextResponse.json({ ok: true, id })
    } catch (err: any) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
    } finally {
      conn.release()
    }
  },

  async createMiniReview(round_id: number) {
    const conn = await getConnection()
    try {
      const id = await NotifyModel.create(conn, {
        round_id,
        channel: 'system',
        recipients: 'lead',
        status: 'pending',
        event: 'mini_review',
      })
      return NextResponse.json({ ok: true, id })
    } catch (err: any) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
    } finally {
      conn.release()
    }
  },

  async updateStatus(req: Request, { params }: { params: { id: string } }) {
    const conn = await getConnection()
    try {
      const id = Number(params.id)
      const { status } = await req.json()

      if (!['pending', 'sent', 'failed'].includes(status))
        return NextResponse.json({ ok: false, error: 'Invalid status' }, { status: 400 })

      const updated = await NotifyModel.updateStatus(conn, id, status)
      if (!updated)
        return NextResponse.json({ ok: false, error: 'Not found' }, { status: 404 })

      return NextResponse.json({ ok: true })
    } catch (err: any) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 500 })
    } finally {
      conn.release()
    }
  },
}
