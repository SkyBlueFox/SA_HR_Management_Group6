
// export default function TopBar(){
//   return (
//     <div className="topbar">
//       <div style={{width:260}} className="brand">HR Eval</div>
//       <h3 className="title">EMP001 Somchai Rakdee • HR Department</h3>
//       <div style={{display:'flex',gap:8,alignItems:'center'}}>
//         <input className="search" placeholder="Search..." aria-label="Search"/>
//         <div className="icon" aria-label="Notifications">🔔</div>
//         <form action="/api/auth/logout" method="post"><button className="btn" type="submit">Logout</button></form>
//       </div>
//     </div>
//   );
// }


'use client';
import { useEffect, useState } from 'react';

export default function TopBar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = () => {
      const name = sessionStorage.getItem('user_name');
      const role = sessionStorage.getItem('user_role');
      if (name && role) setUser({ name, role });
      else setUser(null);
    };

    loadUser();
    window.addEventListener('storage', loadUser);
    return () => window.removeEventListener('storage', loadUser);
  }, []);

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      sessionStorage.removeItem('user_name');
      sessionStorage.removeItem('user_role');
      window.location.href = '/';
    }
  }

  return (
    <div className="topbar">
      <div style={{ width: 260 }} className="brand">HR Eval</div>

      <h3 className="title">
        {user ? `${user.name} • ${user.role}` : ''}
      </h3>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input className="search" placeholder="Search..." aria-label="Search" />
        <div className="icon" aria-label="Notifications">🔔</div>
        {user && (
          <button className="btn" type="button" onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
    </div>
  );
}


