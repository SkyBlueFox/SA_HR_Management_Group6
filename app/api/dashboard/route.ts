import { NextResponse } from 'next/server';
import { authOptions } from "../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"

import { DashboardController } from '../../controllers/dashboard.controller'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

    const role = session.user.role?.toLowerCase()
    if (session.user.role !== "hr" && session.user.role !== "lead") return NextResponse.json({ error: "forbidden", role }, { status: 403 })
        
    const data = await DashboardController.getSummary()
    return NextResponse.json({ ok: true, data }, { status: 200 })
  } catch (err: any) {
    console.error('Dashboard summary error:', err)
    return NextResponse.json(
      { ok: false, message: err.message || 'Server error' },
      { status: 500 }
    )
  }
}
