import { NextResponse } from 'next/server';
import { registerEmployeeController } from '../../../../controllers/user.controller';

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    const result = await registerEmployeeController(name, email, password);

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
