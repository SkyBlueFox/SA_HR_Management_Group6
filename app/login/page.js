// 'use client';
// import { useRouter } from 'next/navigation';
// import { useState } from 'react';

// export default function Page(){
//   const r = useRouter();
//   const [role,setRole] = useState('hr');
//   const [show,setShow] = useState(false);
//   const [email,setEmail] = useState('');
//   const [pass,setPass] = useState('');
//   const [err,setErr] = useState('');

//   function submit(e){
//     e.preventDefault();
//     if(!email || !pass){ setErr('กรอกอีเมลและรหัสผ่าน'); return; }
//     document.cookie = `role=${role}; path=/; max-age=86400`;
//     r.push('/dashboard');
//   }





//   return (
//     <div className="auth-wrap">
//       <form onSubmit={submit} className="auth-card" aria-label="Login form">
//         <h2 className="auth-title">เข้าสู่ระบบ</h2>
//         <p className="auth-sub">ใส่ข้อมูลเพื่อเข้าใช้งานระบบประเมิน</p>

//         <div className="field">
//           <label>อีเมล</label>
//           <input className="input" type="email" placeholder="you@company.com"
//                  value={email} onChange={e=>setEmail(e.target.value)} />
//         </div>

//         <div className="field">
//           <label>รหัสผ่าน</label>
//           <div className="input-wrap">
//             <input className="input" type={show?'text':'password'} placeholder="••••••••"
//                    value={pass} onChange={e=>setPass(e.target.value)} />
//             <span className="eye" onClick={()=>setShow(s=>!s)} aria-label="toggle password">
//               {show ? '🙈' : '👁️'}
//             </span>
//           </div>
//         </div>

//         <div className="field">
//           <label>บทบาท</label>
//           <select className="input" value={role} onChange={e=>setRole(e.target.value)}>
//             <option value="hr">HR</option>
//             <option value="manager">หัวหน้า</option>
//             <option value="employee">พนักงาน</option>
//           </select>
//           <div className="help">หน้าทดสอบ: เลือกบทบาทเพื่อพาไปแดชบอร์ดที่เกี่ยวข้อง</div>
//         </div>

//         <div className="actions">
//           <label style={{display:'flex',gap:8,alignItems:'center'}}>
//             <input type="checkbox" /> จำการเข้าสู่ระบบ
//           </label>
//           <a className="link" href="#">ลืมรหัสผ่าน</a>
//         </div>

//         {err && <div style={{color:'#b91c1c',fontSize:12,marginTop:8}}>{err}</div>}

//         <button className="btn btn-xl" type="submit">เข้าสู่ระบบ</button>

//         <div className="separator">หรือ</div>

//         <div className="row">
//           <a className="btn" style={{flex:1,textAlign:'center',background:'#eef4ff',color:'#0b63ff'}} href="/auth/register">
//             สมัครใช้งาน
//           </a>
//         </div>
//       </form>
//     </div>
//   );
// }



'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function Page() {
  const r = useRouter();
  const [role, setRole] = useState('HR'); // ใช้แค่แสดงผล ไม่ส่งไป API
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

    async function submit(e) {
    e.preventDefault();
    setErr('');
    if (!email || !pass) {
      setErr('กรอกอีเมลและรหัสผ่าน');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setErr(data.message || 'เข้าสู่ระบบไม่สำเร็จ');
        return;
      }

    sessionStorage.setItem('user_name', data.name);
    sessionStorage.setItem('user_role', data.role);
    window.dispatchEvent(new Event('storage'));
    
      switch (data.role?.toLowerCase()) {
        case 'hr':
          r.push('/hr/dashboard');
          break;
        case 'manager':
          r.push('/manager/dashboard');
          break;
        default:
          r.push('/employee/profile');
      }
    } catch (err) {
      setErr('เชื่อมต่อไม่ได้');
    } finally {
      setLoading(false);
    }
  }


  return (
    <div className="auth-wrap">
      <form onSubmit={submit} className="auth-card" aria-label="Login form">
        <h2 className="auth-title">เข้าสู่ระบบ</h2>
        <p className="auth-sub">ใส่ข้อมูลเพื่อเข้าใช้งานระบบประเมิน</p>

        <div className="field">
          <label>อีเมล</label>
          <input className="input" type="email" placeholder="you@company.com"
                 value={email} onChange={e => setEmail(e.target.value)} />
        </div>

        <div className="field">
          <label>รหัสผ่าน</label>
          <div className="input-wrap">
            <input className="input" type={show ? 'text' : 'password'} placeholder="••••••••"
                   value={pass} onChange={e => setPass(e.target.value)} />
            <span className="eye" onClick={() => setShow(s => !s)} aria-label="toggle password">
              {show ? '🙈' : '👁️'}
            </span>
          </div>
        </div>

        {/* <div className="field">
          <label>บทบาท</label>
          <select className="input" value={role} onChange={e => setRole(e.target.value.toUpperCase())}>
            <option value="HR">HR</option>
            <option value="MANAGER">หัวหน้า</option>
            <option value="EMPLOYEE">พนักงาน</option>
          </select>
          <div className="help">เลือกบทบาทให้ตรงกับที่ลงทะเบียนไว้</div>
        </div> */}

        <div className="actions">
          <label style={{display:'flex',gap:8,alignItems:'center'}}>
            <input type="checkbox" /> จำการเข้าสู่ระบบ
          </label>
          <a className="link" href="#">ลืมรหัสผ่าน</a>
        </div>

        {err && <div style={{color:'#b91c1c',fontSize:12,marginTop:8}}>{err}</div>}

        <button className="btn btn-xl" type="submit" disabled={loading}>
          {loading ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
        </button>

        <div className="separator">หรือ</div>

        <div className="row">
          <a className="btn" style={{flex:1,textAlign:'center',background:'#eef4ff',color:'#0b63ff'}} href="/register">
            สมัครใช้งาน
          </a>
        </div>
      </form>
    </div>
  );
}
