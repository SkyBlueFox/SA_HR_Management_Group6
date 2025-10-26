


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


import { cookies } from 'next/headers';

export async function verifySession() {
  const cookieStore = cookies();
  const token = cookieStore.get('session_token')?.value;
  const exp = cookieStore.get('session_exp')?.value;

  if (!token || !exp) return null;
  if (Date.now() > Number(exp)) return null;

  return { token, ok: true };
}

