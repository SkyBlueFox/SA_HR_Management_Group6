import { authOptions } from "../../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"
import { NextResponse } from 'next/server';
import { UserController } from '../../../controllers/user.controller';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions)
        const { name, email, password, role } = await req.json();
        const currentRole = session?.user?.role?.toLowerCase() || null
        //console.log(currentRole, role)
        const result = await UserController.registerUser(name, email, password, role, currentRole);
        return NextResponse.json(result, { status: result.status });
  } catch (err) {
        console.error('Register error:', err);
        return NextResponse.json({ ok: false, status: 500, message: 'Server error' }, { status: 500 });
  }
}
