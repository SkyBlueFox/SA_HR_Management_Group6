import { conn } from '../../../lib/db'
import jwt from 'jsonwebtoken';

import { NextResponse } from "next/server";
const secret = process.env.JWT_SECRET;


const authenticateToken = async (request) => {
  const authHeader = request.headers.get("authorization");
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return { error: true, response: NextResponse.json({ message: "Unauthorized" }, { status: 401 }) };

  try {
    const user = jwt.verify(token, secret);
    return { user };
  } catch {
    return { error: true, response: NextResponse.json({ message: "Forbidden" }, { status: 403 }) };
  }
};

export async function GET(request) {
  const auth = await authenticateToken(request);
  if (auth.error) return auth.response;

  try {
    const [rows] = await conn.query("SELECT email FROM users");
    const emails = rows.map((r) => r.email);
    return NextResponse.json(emails);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
