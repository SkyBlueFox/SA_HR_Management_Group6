import bcrypt from 'bcryptjs';
import { toPublic, type PublicUser, UserModel, } from '../models/user.model';

type LoginOK = { ok: true; user: PublicUser; token: string; expMs: number; maxAge: number };
type LoginFail = { ok: false; status: number; message: string };
export type LoginResult = LoginOK | LoginFail;

export const UserController = {

  async changePassword(
    userId: number,
    oldPw: string,
    newPw: string,
  ) {
    const user = await UserModel.findById(userId);
    if (!user) {
      return { ok: false, status: 404, message: 'ไม่พบผู้ใช้' };
    }
    const valid = await bcrypt.compare(oldPw, user.password);
    if (!valid) {
      return { ok: false, status: 401, message: 'รหัสผ่านเดิมไม่ถูกต้อง' };
    }
    const hashed = await bcrypt.hash(newPw, 10);
    await UserModel.updatePassword(userId, hashed);

    return { ok: true, status: 200, message: 'เปลี่ยนรหัสผ่านสำเร็จ' };
  },

  async registerUser(
    name: string,
    email: string,
    password: string,
    roleRequest: string,
  ) {
    name = name.trim();
    email = email.trim();
    password = password.trim();
    roleRequest = roleRequest.trim();

    if (!name || !email || !password || !roleRequest)
      return { ok: false, status: 400, message: 'Missing fields' };


    const exists = await UserModel.findByEmail(email);
  

    if (exists)
      return { ok: false, status: 400, message: 'Email already registered' };

    await UserModel.createUser(name, email, password, roleRequest);
    return {
      ok: true,
      status: 201,
      message: `User ${roleRequest} registered successfully`,
    };
  },

  async listUsers(roleFilter?: string,  departmentId?: number) {
    return await UserModel.listUsers(roleFilter, departmentId);
  },

  async getUserById(targetId, currentRole, currentUserId) {
    if (!currentRole) return { ok: false, status: 401, message: 'Unauthorized' };
    const lower = currentRole.toLowerCase();

    // HR Lead → ดูได้
    if (lower === 'hr' || lower === 'lead') {
      const user = await UserModel.getUserWithDetails(targetId);
      return user
        ? { ok: true, status: 200, data: user }
        : { ok: false, status: 404, message: 'User not found' };
    }

    // // Lead → ดูลูกทีมของตัวเอง 
    // if (lower === 'lead') {
    //   // const canView = await UserModel.isLeadOf(targetId, currentUserId);
    //   // if (!canView) return { ok: false, status: 403, message: 'Forbidden: not your employee' };
    //   // const user = await UserModel.getUserWithDetails(targetId);
    //   // return { ok: true, status: 200, data: user };
    // }

    // Employee → ดูได้เฉพาะโปรไฟล์ตัวเอง
    if (lower === 'employee' && Number(targetId) !== Number(currentUserId)) {
      return { ok: false, status: 403, message: 'Forbidden: not your profile' };
    }

    const user = await UserModel.getUserWithDetails(targetId);
    return user
      ? { ok: true, status: 200, data: user }
      : { ok: false, status: 404, message: 'User not found' };
  },

   async getActiveEmployeesByDepartment(department_id: number) {
    if (!department_id) throw new Error('ต้องระบุ department_id')

    const employees = await UserModel.findActiveEmployeesByDepartment(department_id)
    return employees
  },





}

