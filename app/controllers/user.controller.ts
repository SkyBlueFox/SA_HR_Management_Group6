import crypto from 'node:crypto';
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
    currentUserId: number,
    role: string,
  ) {
    if (currentUserId !== userId && role.toLowerCase() !== 'hr') {
      return { ok: false, status: 403, message: 'Forbidden: cannot change others password' };
    }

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

  // async login(email: string,password: string): Promise<LoginResult> {
  //   const user = await UserModel.findByEmail(email);
  //   if (!user)
  //     return { ok: false, status: 401, message: 'ไม่พบผู้ใช้' };

  //   const ok = await UserModel.verifyPassword(password, user.password);
  //   if (!ok)
  //     return { ok: false, status: 401, message: 'รหัสผ่านไม่ถูกต้อง' };

  //   const token = crypto.randomUUID();
  //   const maxAge = 60 * 60 * 3; // 3 ชม.
  //   const expMs = Date.now() + maxAge * 1000;

  //   return { ok: true, user: toPublic(user), token, expMs, maxAge };
  // },

  async registerUser(
    name: string,
    email: string,
    password: string,
    roleRequest: string,
    currentRole?: string
  ) {
    name = name.trim();
    email = email.trim();
    password = password.trim();
    roleRequest = roleRequest.trim();

    if (!name || !email || !password || !roleRequest)
      return { ok: false, status: 400, message: 'Missing fields' };

    // เช็กสิทธิ์: ห้ามสมัคร HR/Lead ถ้ายังไม่ login
    if (!currentRole && (roleRequest === 'hr' || roleRequest === 'lead')) {
      return {
        ok: false,
        status: 403,
        message: 'Forbidden: cannot self-register HR or Lead',
      };
    }

    // อนุญาตเฉพาะ HR หรือกรณี self-register employee
    if (currentRole && currentRole !== 'hr' && roleRequest !== 'employee') {
      return {
        ok: false,
        status: 403,
        message: 'Forbidden: insufficient privileges',
      };
    }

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

  async listUsers(currentRole: string, roleFilter?: string,  departmentId?: number) {
    if (currentRole.toLowerCase() !== 'hr' && currentRole.toLocaleLowerCase() !== 'lead') {
      return { ok: false, status: 403, message: 'Forbidden' };
    }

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






}

