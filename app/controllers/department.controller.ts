import { NextResponse } from 'next/server';
import { DepartmentModel } from '../models/department.model';

export async function createDepartmentController(req: Request) {
  try {
    const body = await req.json();
    const { department_name, lead_id } = body;

    if (!department_name) {
      return NextResponse.json(
        { ok: false, message: 'Department name is required' },
        { status: 400 }
      );
    }

    const result = await DepartmentModel.createDepartment(department_name, lead_id);
    return NextResponse.json({ ok: true, data: result });
  } catch (err: any) {
    if (err.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { ok: false, message: 'Department name already exists' },
        { status: 409 }
      );
    }
    console.error('Create department error:', err);
    return NextResponse.json({ ok: false, message: 'Server error' }, { status: 500 });
  }
}


export async function listDepartmentController() {
  try {
    const rows = await DepartmentModel.listDepartments();
    return NextResponse.json({ ok: true, data: rows });
  } catch (err) {
    console.error('List department error:', err);
    return NextResponse.json(
      { ok: false, message: 'Server error' },
      { status: 500 }
    );
  }
}
