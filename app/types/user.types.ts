import type { RowDataPacket } from 'mysql2/promise'

export type UserRow = RowDataPacket & {
  user_id: number
  name: string
  role: string
  email: string
  password: string
  department_id: number
}

export type PublicUser = Pick<UserRow, 'user_id' | 'name' | 'role' | 'email'>

export function toPublic(u: UserRow): PublicUser {
  const { user_id, name, role, email } = u
  return { user_id, name, role, email }
}
