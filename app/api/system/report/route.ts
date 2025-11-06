import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { SystemController } from '../../../controllers/system.controller'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session)
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

  try {
    const { searchParams } = new URL(req.url)
    const scope = searchParams.get('scope') || 'all'

    // ส่ง user_id ให้ controller ด้วย
    const result = await SystemController.listReports(scope, session.user)
    return NextResponse.json(result, { status: result.status || 200 })
  } catch (err: any) {
    console.error('Report error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
