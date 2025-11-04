import bcrypt from 'bcryptjs'
import { pool } from '../lib/db'
import { UserModel } from '../models/hr.model'

export class AuthService {
  static async verifyUser(email: string, password: string) {
    const conn = await pool.getConnection()
    const userRepo = new UserModel(conn)
    try {
      const user = await userRepo.findByEmailWithStatus(email)
      if (!user) return null
      if (user.status === 'inactive') return null

      const valid = await bcrypt.compare(password, user.password)
      if (!valid) return null

      return {
        id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    } catch (err) {
      console.error('verifyUser error:', err)
      return null
    } finally {
      conn.release()
    }
  }
}
