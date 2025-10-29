import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { GradeController } from '../../controllers/grade.controller'

//ดูชุดประเมิน
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })


    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')  
    const result = await GradeController.listSchemas(status)
    return NextResponse.json({ ok: true, data: result }, { status: 200 })
  } catch (err: any) {
    console.error('Get grade error:', err)
    return NextResponse.json({ ok: false, message: err.message }, { status: 500 })
  }
}
