import { NextResponse } from 'next/server'
import { EmployeeController } from '../../../controllers/employee.controller'
import { authOptions } from "../../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session) 
        return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });

    const role = session.user.role?.toLowerCase()
    if (role?.toLowerCase() !== 'hr' && role?.toLowerCase() !== 'lead') 
        return { ok: false, status: 403, message: 'Forbidden' };
    
    const result = await EmployeeController.handleTerminate(req)
    return result
}
