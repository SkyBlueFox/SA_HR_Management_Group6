import { NextResponse } from 'next/server';
import { DepartmentController } from '../../../controllers/department.controller';
import { verifySession } from '../../../lib/auth';

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json(
        { ok: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { department_name, lead_id } = await req.json();

    const cookie = req.headers.get('cookie') || '';
    const role =
      cookie
        .split(';')
        .map(c => c.trim())
        .find(c => c.startsWith('role='))
        ?.split('=')[1]
        ?.trim()

    const result = await DepartmentController.createDepartment(
      department_name,
      lead_id,
      role
    );

    return NextResponse.json(result, { status: result.status });
  } catch (err) {
    console.error('Create department error:', err);
    return NextResponse.json(
      { ok: false, message: 'Server error' },
      { status: 500 }
    );
  }
}




