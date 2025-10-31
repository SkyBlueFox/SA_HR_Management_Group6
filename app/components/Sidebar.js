// 'use client';

// import Link from 'next/link';
// import { usePathname } from 'next/navigation';

// export default function Sidebar({ role, roleKey, items }) {
//   const pathname = usePathname();
//   const isActive = (href) => pathname === href || pathname.startsWith(href + '/');

//   return (
//     <aside className="sidenav" aria-label="Sidebar">
//       <Link href={`/${roleKey}/profile`} className="profile" aria-label="Open profile">
//         <div className="avatar" />
//         <div>
//           <div className="brand-text">Somchai Rakdee</div>
//           <div className="muted">somchai@company.com</div>
//         </div>
//       </Link>

//       <div className="muted">บทบาท: {role}</div>

//       {items.map((it) => {
//         const active = isActive(it.href);
//         return (
//           <Link
//             key={it.href}
//             href={it.href}
//             className={`navitem${active ? ' active' : ''}`}
//             aria-current={active ? 'page' : undefined}
//           >
//             <span>{it.label}</span>
//           </Link>
//         );
//       })}

//       <div style={{ flex: 1 }} />
//     </aside>
//   );
// }




<<<<<<< HEAD


=======
>>>>>>> fc4a556d06e8dc6dca3af32053127a198fd7458f
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'

export default function Sidebar({ role, roleKey, items }) {
  const pathname = usePathname()
<<<<<<< HEAD
  const { data: session } = useSession()
  const user = session?.user
  const isActive = (href) => pathname === href || pathname.startsWith(href + '/')
=======
  const { data: session, status } = useSession()
  const isActive = (href) => pathname === href || pathname.startsWith(href + '/')

  const user = session?.user
>>>>>>> fc4a556d06e8dc6dca3af32053127a198fd7458f

  return (
    <aside className="sidenav" aria-label="Sidebar">
      <Link href={`/${roleKey}/profile`} className="profile" aria-label="Open profile">
        <div className="avatar" />
        <div>
<<<<<<< HEAD
          <div className="brand-text">{user?.name || 'ไม่พบชื่อผู้ใช้'}</div>
          <div className="muted">{user?.email || 'ไม่มีอีเมล'}</div>
=======
          <div className="brand-text">
            {status === 'authenticated' ? user?.name || 'ไม่พบชื่อ' : 'Loading...'}
          </div>
          <div className="muted">
            {status === 'authenticated' ? user?.email || '-' : ''}
          </div>
>>>>>>> fc4a556d06e8dc6dca3af32053127a198fd7458f
        </div>
      </Link>

      <div className="muted">บทบาท: {user?.role || role}</div>

      {items.map((it) => {
        const active = isActive(it.href)
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`navitem${active ? ' active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <span>{it.label}</span>
          </Link>
        )
      })}

      <div style={{ flex: 1 }} />
    </aside>
  )
}

