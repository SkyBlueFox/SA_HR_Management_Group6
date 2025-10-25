


// export function getRole(){
//   return cookies().get('role')?.value || 'employee'; // 'hr' | 'manager' | 'employee'
// }
// export function getUserContext(){
//   const c = cookies();
//   return {
//     role: getRole(),
//     employeeId: c.get('empId')?.value || 'EMP765',
//     department: c.get('dept')?.value || 'Engineering',
//   };
// }


// // app/lib/auth.ts
// import { cookies } from 'next/headers';
// import { jwtVerify } from 'jose';

// const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'dev_secret');

// export async function getCurrentUser() {
//   const token = (await cookies()).get('token')?.value;
//   if (!token) return null;
//   try {
//     const { payload } = await jwtVerify(token, SECRET);
//     return payload as { sub: number; email: string; role: string; exp: number };
//   } catch { return null; }
// }

