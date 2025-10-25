import { NextResponse } from 'next/server';
import { registerController } from '../../../controllers/user.controller';

export async function POST(req: Request) {
  try {
    const { name, email, password, role } = await req.json();
    const result = await registerController(name, email, password, role);

    return NextResponse.json(
      { ok: result.ok, message: result.message },
      { status: result.status }
    );
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { ok: false, message: 'Insert failed', error: err.message },
      { status: 500 }
    );
  }
}
