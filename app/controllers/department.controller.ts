import { NextResponse } from 'next/server';
import { DepartmentModel } from '../models/department.model';


export const DepartmentController = {
  async createDepartment(name: string, lead_id: number | null, currentRole?: string) {
    if (currentRole?.toLowerCase() !== 'hr') {
      return { ok: false, status: 403, message: 'Forbidden: HR only' };
    }
    if (!name?.trim()) {
      return { ok: false, status: 400, message: 'Missing department name' };
    }

    const exists = await DepartmentModel.findByName(name);
    const lead_name = await DepartmentModel.findLeadNameById(lead_id);

    // ถ้ามีชื่อแล้วแต่ยังไม่มีหัวหน้า → อัปเดต
    if (exists && (!exists.lead_id || !exists.lead_name)) {
      await DepartmentModel.updateDepartmentLead(exists.department_id, lead_id, lead_name);
      return {
        ok: true,
        status: 200,
        message: 'Lead assigned to existing department',
        department_id: exists.department_id,
      };
    }

    if (exists) {
      return {
        ok: false,
        status: 409,
        message: 'Department already exists with lead assigned',
      };
    }

    const id = await DepartmentModel.createDepartment(name.trim(), lead_id, lead_name);
    return { ok: true, status: 201, message: 'Department created', department_id: id };
  },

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
