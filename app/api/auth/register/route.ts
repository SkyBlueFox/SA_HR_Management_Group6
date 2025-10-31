import { authOptions } from "../../auth/[...nextauth]/route"
import { getServerSession } from "next-auth"
import { NextResponse } from 'next/server';
import { UserController } from '../../../controllers/user.controller';

export async function POST(req: Request) {
      let session = null

      try {
            session = await getServerSession(authOptions)
      } catch {
            session = null
      }

    try {
        //const session = await getServerSession(authOptions)
        const { name, email, password, roleRequest } = await req.json();
        const currentRole = session?.user?.role?.toLowerCase() || null
        console.log(currentRole, roleRequest )

      if(roleRequest === 'employee') {
            const result = await UserController.registerUser(name, email, password, 'employee');
            return NextResponse.json(result, { status: result.status });

        }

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
      }else{
        const result = await UserController.registerUser(name, email, password, roleRequest);
        return NextResponse.json(result, { status: result.status });

      }

  } catch (err) {
        console.error('Register error:', err);
        return NextResponse.json({ ok: false, status: 500, message: 'Server error' }, { status: 500 });
  }
}
