import bcrypt from "bcryptjs"
import { UserModel } from "../models/user.model"

export async function verifyUser(email, password) {
  const user = await UserModel.findByEmail(email)
  if (!user) return null

  const ok = await bcrypt.compare(password, user.password)
  return ok ? user : null
}
