import { NextResponse } from 'next/server'
import { authOptions } from "../../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"
import { EvaluationController } from '../../../controllers/evaluation.controller'

//ดูรอบประเมิน
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const role = session.user.role?.toLowerCase()
    if (role !== 'hr' && role !== 'lead')
      return NextResponse.json({ ok: false, message: 'Forbidden', role }, { status: 403 })

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const result = await EvaluationController.listRounds(status)
    return NextResponse.json({ ok: true, data: result }, { status: 200 })
  } catch (err) {
    console.error('List rounds error:', err)
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 })
  }
}

//เปิดรอบประเมิน
// export async function POST(req: Request) {
//   try {
//     const session = await getServerSession(authOptions)
//     if (!session)
//       return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

//     const {round_name,  start_date, end_date,  status, description, } = await req.json()
//     const currentRole = session.user.role?.toLowerCase()
//     if (currentRole !== 'hr')  return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 });

//     console.log(currentRole)

//     const result = await EvaluationController.createRound(
//       round_name,
//       start_date,
//       end_date,
//       status,
//       description,
//     )

//     return NextResponse.json(result, { status: result.status })
//   } catch (err) {
//     console.error('Create round error:', err)
//     return NextResponse.json(
//       { ok: false, message: 'Server error' },
//       { status: 500 }
//     )
//   }
// }


export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session)
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })

    const {
      round_name,
      start_date,
      end_date,
      deadline,
      grace,
      grading_mode,
      params,
      status,
      description
    } = await req.json()

    const currentRole = session.user.role?.toLowerCase()
    if (currentRole !== 'hr')
      return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 })

    console.log('Create EvalRound by:', currentRole)

    const result = await EvaluationController.createRound(
      round_name,
      start_date,
      end_date,
      deadline,
      grace,
      grading_mode,
      params,
      status,
      description
    )

    return NextResponse.json(result, { status: result.status || 200 })
  } catch (err) {
    console.error('Create round error:', err)
    return NextResponse.json(
      { ok: false, message: 'Server error' },
      { status: 500 }
    )
  }
}