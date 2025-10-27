// import { getAllUsers } from '../../lib/users';
// import { getUserContext } from '../../lib/auth';

// export default function Page(){
//   const { department } = getUserContext();
//   const users = getAllUsers().filter(u => u.department === department);
//   return (
//     <div>
//       <h2 style={{ color:'#0f2f75' }}>Team Overview • {department}</h2>
//       {users.map(u=>(
//         <div key={u.id} className="pill">
//           <div>{u.id} {u.name}</div>
//           <div>{u.department}</div>
//           <div>-</div>
//           <div>in_progress</div>
//           <div>{u.manager || '-'}</div>
//         </div>
//       ))}
//     </div>
//   );
// }



import { getServerSession } from "next-auth"
import { authOptions } from "../../api/auth/[...nextauth]/route"
import { cookies } from "next/headers"

export default async function Page() {
  const session = await getServerSession(authOptions)
  const userId = session?.user?.id

  if (!userId) return <p>ไม่พบ session ผู้ใช้</p>

  const cookie = cookies().toString()

  const ld = await fetch(`${process.env.NEXTAUTH_URL}/api/users/${userId}`, {
    cache: "no-store",
    headers: { cookie },
  })
  const lead = await ld.json()

  if (!lead?.department_id) return <p>ไม่พบข้อมูลแผนก</p>

  const res = await fetch(
    `${process.env.NEXTAUTH_URL}/api/users?role=employee&department_id=${lead.department_id}`,
    { cache: "no-store",
    headers: { cookie },
    })
  const json = await res.json()
  const users = json.data || [] 

  return (
    //   <div>
    //     <h2 style={{ color: "#0f2f75" }}>
    //       Team Overview • {lead.department_name}
    //     </h2>
    //     {users.length > 0 ? (
    //       users.map(u => (
    //         <div key={u.user_id} className="pill">
    //           <div>{u.emp_number} - {u.user_name}</div>
    //           <div>{u.department_name}</div>
    //           <div>-</div>
    //           <div>in_progress</div>
    //           <div>{u.lead_name || '-'}</div>
    //         </div>
    //       ))
    //     ) : (
    //       <p>ไม่มีพนักงานในแผนกนี้</p>
    //     )}
    // </div>
     <div>
      <h2 style={{ color: "#0f2f75" }}>พนักงานในแผนก</h2>
      {users.length > 0 ? (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>ชื่อ</th>
              <th>อีเมล</th>
              <th>ตำแหน่ง</th>
              <th>เบอร์โทร</th>
              <th>แผนก</th>
              <th>หัวหน้า</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.user_id}>
                <td>{u.user_id}</td>
                <td>{u.user_name}</td>
                <td>{u.email}</td>
                <td>{u.position || "-"}</td>
                <td>{u.phone || "-"}</td>
                <td>{u.department_name || "-"}</td>
                <td>{u.lead_name || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>ไม่มีพนักงานในแผนกนี้</p>
      )}
    </div>
  )
}
