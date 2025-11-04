// import bcrypt from 'bcryptjs'
// import { getConnection } from '../lib/db'
// import { toPublic, type PublicUser, UserModel } from '../models/user.model'

// type LoginOK = { ok: true; user: PublicUser; token: string; expMs: number; maxAge: number }
// type LoginFail = { ok: false; status: number; message: string }
// export type LoginResult = LoginOK | LoginFail

// export const UserController = {
//   async changePassword(userId: number, oldPw: string, newPw: string) {
//     const conn = await getConnection()
//     try {
//       const user = await UserModel.findById(conn, userId)
//       if (!user) return { ok: false, status: 404, message: 'ไม่พบผู้ใช้' }

//       const valid = await bcrypt.compare(oldPw, user.password)
//       if (!valid) return { ok: false, status: 401, message: 'รหัสผ่านเดิมไม่ถูกต้อง' }

//       const hashed = await bcrypt.hash(newPw, 10)
//       await UserModel.updatePassword(conn, userId, hashed)

//       return { ok: true, status: 200, message: 'เปลี่ยนรหัสผ่านสำเร็จ' }
//     } finally {
//       conn.release()
//     }
//   },

//   async registerUser(name: string, email: string, password: string, roleRequest: string) {
//     const conn = await getConnection()
//     try {
//       name = name.trim()
//       email = email.trim()
//       password = password.trim()
//       roleRequest = roleRequest.trim()

//       if (!name || !email || !password || !roleRequest)
//         return { ok: false, status: 400, message: 'Missing fields' }

//       const exists = await UserModel.findByEmail(conn, email)
//       if (exists) return { ok: false, status: 400, message: 'Email already registered' }

//       await UserModel.createUser(conn, name, email, password, roleRequest)
//       return {
//         ok: true,
//         status: 201,
//         message: `User ${roleRequest} registered successfully`,
//       }
//     } finally {
//       conn.release()
//     }
//   },

//   async listUsers(roleFilter?: string, departmentId?: number) {
//     const conn = await getConnection()
//     try {
//       const users = await UserModel.listUsers(conn, roleFilter, departmentId)
//       return users
//     } finally {
//       conn.release()
//     }
//   },

//   async getUserById(targetId: number, currentRole: string, currentUserId: number) {
//     const conn = await getConnection()
//     try {
//       if (!currentRole) return { ok: false, status: 401, message: 'Unauthorized' }
//       const lower = currentRole.toLowerCase()

//       if (lower === 'hr' || lower === 'lead') {
//         const user = await UserModel.getUserWithDetails(conn, targetId)
//         return user
//           ? { ok: true, status: 200, data: user }
//           : { ok: false, status: 404, message: 'User not found' }
//       }

//       if (lower === 'employee' && Number(targetId) !== Number(currentUserId))
//         return { ok: false, status: 403, message: 'Forbidden: not your profile' }

//       const user = await UserModel.getUserWithDetails(conn, targetId)
//       return user
//         ? { ok: true, status: 200, data: user }
//         : { ok: false, status: 404, message: 'User not found' }
//     } finally {
//       conn.release()
//     }
//   },

//   async getActiveEmployeesByDepartment(department_id: number) {
//     if (!department_id) throw new Error('ต้องระบุ department_id')
//     const conn = await getConnection()
//     try {
//       const employees = await UserModel.findActiveEmployeesByDepartment(conn, department_id)
//       return employees
//     } finally {
//       conn.release()
//     }
//   },
// }














import bcrypt from 'bcryptjs'
import { getConnection } from '../lib/db'
import { UserModel } from '../models/user.model'
import { toPublic, type PublicUser } from '../types/user.types'

type LoginOK = { ok: true; user: PublicUser; token: string; expMs: number; maxAge: number }
type LoginFail = { ok: false; status: number; message: string }
export type LoginResult = LoginOK | LoginFail

export class UserController {
  static async changePassword(userId: number, oldPw: string, newPw: string) {
    const conn = await getConnection()
    const repo = new UserModel(conn)
    try {
      const user = await repo.findById(userId)
      if (!user) return { ok: false, status: 404, message: 'ไม่พบผู้ใช้' }

      const valid = await bcrypt.compare(oldPw, user.password)
      if (!valid) return { ok: false, status: 401, message: 'รหัสผ่านเดิมไม่ถูกต้อง' }

      const hash = await bcrypt.hash(newPw, 10)
      await repo.updatePassword(userId, hash)
      return { ok: true, status: 200, message: 'เปลี่ยนรหัสผ่านสำเร็จ' }
    } finally {
      conn.release()
    }
  }

  static async registerUser(name: string, email: string, password: string, roleRequest: string) {
    const conn = await getConnection()
    const repo = new UserModel(conn)
    try {
      name = name.trim(); email = email.trim(); password = password.trim(); roleRequest = roleRequest.trim()
      if (!name || !email || !password || !roleRequest)
        return { ok: false, status: 400, message: 'Missing fields' }

      const exists = await repo.findByEmail(email)
      if (exists) return { ok: false, status: 400, message: 'Email already registered' }

      await repo.createUser(name, email, password, roleRequest)
      return { ok: true, status: 201, message: `User ${roleRequest} registered successfully` }
    } finally {
      conn.release()
    }
  }

  static async listUsers(roleFilter?: string, departmentId?: number) {
    const conn = await getConnection()
    const repo = new UserModel(conn)
    try {
      return await repo.listUsers(roleFilter, departmentId)
    } finally {
      conn.release()
    }
  }

  static async getUserById(targetId: number, currentRole: string, currentUserId: number) {
    const conn = await getConnection()
    const repo = new UserModel(conn)
    try {
      if (!currentRole) return { ok: false, status: 401, message: 'Unauthorized' }
      const lower = currentRole.toLowerCase()

      if (lower === 'hr' || lower === 'lead') {
        const user = await repo.getUserWithDetails(targetId)
        return user ? { ok: true, status: 200, data: user } : { ok: false, status: 404, message: 'User not found' }
      }

      if (lower === 'employee' && Number(targetId) !== Number(currentUserId))
        return { ok: false, status: 403, message: 'Forbidden: not your profile' }

      const user = await repo.getUserWithDetails(targetId)
      return user ? { ok: true, status: 200, data: user } : { ok: false, status: 404, message: 'User not found' }
    } finally {
      conn.release()
    }
  }

  static async getActiveEmployeesByDepartment(department_id: number) {
    if (!department_id) throw new Error('ต้องระบุ department_id')
    const conn = await getConnection()
    const repo = new UserModel(conn)
    try {
      return await repo.findActiveEmployeesByDepartment(department_id)
    } finally {
      conn.release()
    }
  }
}

