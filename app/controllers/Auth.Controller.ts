// import bcrypt from 'bcryptjs'
// import { getConnection } from '../lib/db'
// import { UserModel } from '../models/user.model'

// export async function verifyUser(email: string, password: string) {
//   const conn = await getConnection()
//   try {
//     await conn.beginTransaction()

//     const user = await UserModel.findByEmailWithStatus(conn, email)
//     if (!user) {
//       await conn.rollback()
//       return null
//     }

//     if (user.status === 'inactive') {
//       await conn.rollback()
//       return null
//     }

//     const valid = await bcrypt.compare(password, user.password)
//     if (!valid) {
//       await conn.rollback()
//       return null
//     }

//     await conn.commit()
//     return {
//       id: user.user_id,
//       name: user.name,
//       email: user.email,
//       role: user.role,
//     }
//   } catch (err) {
//     await conn.rollback()
//     console.error('verifyUser error:', err)
//     return null
//   } finally {
//     conn.release()
//   }
// }



import { AuthService } from '../services/auth.service'

export async function verifyUser(email: string, password: string) {
  return await AuthService.verifyUser(email, password)
}
