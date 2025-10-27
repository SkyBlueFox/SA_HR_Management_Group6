import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { UserController } from '../../../controllers/user.controller';

export async function POST(req: Request) {
    try {
        const { name, email, password, role } = await req.json();
        const currentRole = cookies().get('role')?.value;
        const result = await UserController.registerUser(name, email, password, role, currentRole);
        return NextResponse.json(result, { status: result.status });
  } catch (err) {
        console.error('Register error:', err);
        return NextResponse.json({ ok: false, status: 500, message: 'Server error' }, { status: 500 });
  }
}
