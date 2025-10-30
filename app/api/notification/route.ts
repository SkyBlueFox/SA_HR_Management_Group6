
import { NextResponse } from 'next/server';
import { authOptions } from "../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"
import { NotificationController } from '../../controllers/notification.controller';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

  return NotificationController.list(session);
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

    const body = await req.json();

    // ถ้ามี event เป็น mini_review 
    if (body.event === 'mini_review' && body.round_id) {
      return NotificationController.createMiniReview(body.round_id);
    }

    // ถ้าไม่ใช่ mini_review ใช้การสร้างทั่วไป
    return NotificationController.create(req);
  } catch (err) {
    console.error('POST /api/notification error:', err);
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

