'use client';
import { useState, useEffect } from 'react';

export default function ProfileForm({ user }) {
  const [role, setRole] = useState('');
  const [userId, setUserId] = useState('');
  

  useEffect(() => {
    const getCookie = name => {
      const match = document.cookie
      .split('; ')
      .find(row => row.startsWith(name + '='));
      return match ? match.split('=')[1]?.trim() : '';
    };

    setRole(getCookie('role'));
    setUserId(getCookie('user_id'));
  }, []);


  // user = { id,name,email,department,manager,role,phone }
  const [show, setShow] = useState(false);
  const [oldPw, setOld] = useState('');
  const [newPw, setNew] = useState('');
  const [cfPw,  setCf]  = useState('');

  async function changePw(e) {
    e.preventDefault();

    if (!oldPw || !newPw) return alert('กรอกข้อมูลให้ครบ');
    if (newPw.length < 8) return alert('รหัสผ่านใหม่อย่างน้อย 8 ตัว');
    if (newPw !== cfPw) return alert('รหัสผ่านใหม่ไม่ตรงกัน');

    try {
      const res = await fetch('/api/users/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          user_id: user.user_id,
          old_password: oldPw,
          new_password: newPw,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'เปลี่ยนรหัสไม่สำเร็จ');

      alert('บันทึกรหัสผ่านเรียบร้อยแล้ว');
      setOld(''); setNew(''); setCf('');
    } catch (err) {
      alert(err.message || 'เกิดข้อผิดพลาด');
    }
  }

    const [education, setEdu] = useState('');
    const [skills, setSkills] = useState('');
    const [startDate, setStart] = useState('');
    const [position, setpot] = useState('');
    const [phone, setphone] = useState('');
    const [file, setFile] = useState(null);

   async function updateProfile(e) {
    e.preventDefault();
    if (!position && !phone && !education && !skills && !startDate && !file && !departmentId) return alert('กรอกข้อมูลอย่างน้อย 1 ช่องหรือแนบไฟล์');

    const formData = new FormData();
    formData.append('user_id', user.user_id);
    formData.append('education', education);
    formData.append('skills', skills);
    formData.append('start_date', startDate);
    formData.append('position', position);
    formData.append('phone', phone);
    formData.append('department_id', departmentId);  
    if (file) formData.append('attachment', file);
    try {
      const res = await fetch('/api/employees/update-profile', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'อัปเดตไม่สำเร็จ');
      alert('บันทึกข้อมูลเรียบร้อย');
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดระหว่างบันทึกข้อมูล');
    }
  }



      const [departments, setDepartments] = useState([]);
      const [departmentId, setDepartmentId] = useState('');

      useEffect(() => {
        (async () => {
          try {
            const res = await fetch('/api/departments', {
              credentials: 'include',
            });
            const json = await res.json();
            if (json.ok && Array.isArray(json.data)) {
              setDepartments(json.data);
            } else {
              setDepartments([]);
            }
          } catch (err) {
            console.error('Fetch department error:', err);
            setDepartments([]);
          }
        })();
      }, []);



  return (
    <div className="settings" style={{maxWidth:720}}>
      {/* 1) สรุปผู้ใช้ */}
      <div className="section">
        <h3>โปรไฟล์</h3>
        <div className="row">
          <div className="avatar" style={{width:64,height:64,borderRadius:16}} />
          <div>
            <div className="brand-text" style={{marginBottom:2}}>{user.name}</div>
            <div className="muted">{user.email}</div>
          </div>
        </div>
      </div>

      {/* 2) ข้อมูลงาน */}
      <div className="section">
        <h3>ข้อมูลงาน</h3>
        <div className="row" style={{gap:16}}>
          <Info k="รหัสพนักงาน" v={user.emp_number || '-'} />
          <Info k="แผนก" v={user.department_name || '-'} />
          <Info k="หัวหน้า" v={user.lead_name || '-'} />
          <Info k="บทบาท" v={user.position || '-'} />
        </div>
      </div>

      {/* 3) ช่องทางติดต่อ */}
      <div className="section">
        <h3>ติดต่อ</h3>
        <div className="row" style={{gap:16}}>
          <Info k="อีเมล" v={user.email || '-'} />
          <Info k="โทร" v={user.phone || '-'} />
        </div>
      </div>

      {/* 4) เปลี่ยนรหัสผ่าน */}
      <form className="section" onSubmit={changePw}>
        <h3>เปลี่ยนรหัสผ่าน</h3>
        <div className="row">
          <input className="input" style={{flex:1}} type={show?'text':'password'}
                 placeholder="รหัสผ่านเดิม" value={oldPw} onChange={e=>setOld(e.target.value)} />
          <input className="input" style={{flex:1}} type={show?'text':'password'}
                 placeholder="รหัสผ่านใหม่ (≥ 8)" value={newPw} onChange={e=>setNew(e.target.value)} />
          <div className="input-wrap" style={{flex:1}}>
            <input className="input" type={show?'text':'password'}
                   placeholder="ยืนยันรหัสผ่านใหม่" value={cfPw} onChange={e=>setCf(e.target.value)} />
            <span className="eye" onClick={()=>setShow(s=>!s)}>{show?'🙈':'👁️'}</span>
          </div>
        </div>
        <div className="row" style={{justifyContent:'flex-end',marginTop:8}}>
          <button className="btn" type="submit">บันทึกรหัสผ่าน</button>
        </div>
      </form>


      {/* === เฉพาะ HR เท่านั้นที่เห็นฟอร์มนี้ === */}
      {role?.toLowerCase() === 'hr' && (
        <form className="section" onSubmit={updateProfile}>
          <h3>แก้ไขบัญชีพนักงาน</h3>

          <div className="row">
            <input
              className="input"
              style={{ flex: 1 }}
              placeholder="การศึกษา"
              value={education}
              onChange={e => setEdu(e.target.value)}
            />
            <input
              className="input"
              style={{ flex: 1 }}
              placeholder="ทักษะ"
              value={skills}
              onChange={e => setSkills(e.target.value)}
            />
            <div className="input-wrap" style={{ flex: 1 }}>
              <input
                className="input"
                type="date"
                placeholder="วันเริ่มงาน"
                value={startDate}
                onChange={e => setStart(e.target.value)}
              />
            </div>
          </div>


          <div className="row" style={{ marginTop: 8 }}>
            <input
              className="input"
              style={{ flex: 1 }}
              placeholder="ตำแหน่ง"
              value={position}
              onChange={e => setpot(e.target.value)}
            />
            <input
              className="input"
              style={{ flex: 1 }}
              placeholder="เบอร์โทร"
              value={phone}
              onChange={e => setphone(e.target.value)}
            />

           

            
          </div>

           <div className="row" style={{marginTop: 8}}>
            <select
              className="input"
              value={departmentId}
              onChange={e => setDepartmentId(e.target.value)}
            >
              <option value="">เลือกแผนก</option>
              {Array.isArray(departments) &&
                departments.map(d => (
                  <option key={d.department_id} value={d.department_id}>
                    {d.department_name}
                  </option>
                ))}
            </select>
           </div>

          <div className="row" style={{ marginTop: 8 }}>
            <input
              className="input"
              type="file"
              accept=".pdf,.jpg,.png,.doc,.docx"
              onChange={e => setFile(e.target.files[0])}
              style={{ flex: 1 }}
            />
            
          </div>

          


          <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
            <button className="btn" type="submit">บันทึกข้อมูล</button>
          </div>
        </form>
      )}



    </div>
  );
}

function Info({k,v}) {
  return (
    <div style={{flex:1,minWidth:140}}>
      <div className="muted">{k}</div>
      <div>{v}</div>
    </div>
  );
}
