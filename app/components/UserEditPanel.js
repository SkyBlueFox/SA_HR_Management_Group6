'use client';
import { useState, useEffect } from 'react';

export default function UserEditPanel() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [role, setRole] = useState('emp');
  const [deptName, setDeptName] = useState('');
  const [leadId, setLeadId] = useState('');

  const [leads, setLeads] = useState([]);



    useEffect(() => {
        (async () => {
          try {
            const res = await fetch('/api/auth/users/lead', { credentials: 'include' });
            const json = await res.json();
            console.log('API data:', json);

            // ต้องเจาะไปถึง json.data.data
            if (json.ok && json.data && Array.isArray(json.data.data)) {
              setLeads(json.data.data);
            } else {
              setLeads([]);
            }
          } catch (err) {
            console.error('Fetch leads error:', err);
            setLeads([]);
          }
        })();
      }, []);


  async function registerUser(e) {
    e.preventDefault();
    if (!name || !email || !pass) return alert('กรอกข้อมูลให้ครบ');
    const res = await fetch(`/api/auth/register/${role}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password: pass }),
    });
    const data = await res.json();
    alert(data.ok ? 'เพิ่มบัญชีสำเร็จ' : data.error || 'เกิดข้อผิดพลาด');
  }

  async function addDept(e) {
    e.preventDefault();

    if (!deptName) return alert('กรอกชื่อแผนก');
    if (!leadId) return alert('เลือกหัวหน้าแผนก');

    try {
      const res = await fetch('/api/auth/department/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          department_name: deptName,
          lead_id: Number(leadId)
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        alert(json.message || 'เพิ่มแผนกล้มเหลว');
        return;
      }

      alert('เพิ่มแผนกเรียบร้อย');
      setDeptName('');
      setLeadId('');
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    }
  }


  

  return (
    <div className="settings" style={{ maxWidth: 720 }}>
      
      {/* เพิ่มบัญชี */}
      <form className="section" onSubmit={registerUser}>
        <h3>เพิ่มบัญชี</h3>
        <div className="row" style={{ marginTop: 8 }}>
          <input className="input" placeholder="ชื่อ-สกุล" value={name} onChange={e => setName(e.target.value)} />
          <input className="input" placeholder="อีเมล" value={email} onChange={e => setEmail(e.target.value)} />
          <input className="input" type="password" placeholder="รหัสผ่าน" value={pass} onChange={e => setPass(e.target.value)} />
          <select className="input" value={role} onChange={e => setRole(e.target.value)}>
            <option value="emp">Employee</option>
            <option value="hr">HR</option>
            <option value="lead">Lead</option>
          </select>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
          <button className="btn" type="submit">สร้างบัญชี</button>
        </div>
      </form>

      {/* เพิ่มแผนก */}
      <form className="section" onSubmit={addDept}>
        <h3>เพิ่มแผนก</h3>
        <div className="row" style={{ marginTop: 8 }}>
            <input 
            className="input" 
                  placeholder="ชื่อแผนก" 
                  value={deptName} 
                  onChange={e => setDeptName(e.target.value)} 
            />

             <select
                className="input"
                value={leadId}
                onChange={e => setLeadId(e.target.value)}
              >
                <option value="">เลือกหัวหน้าแผนก</option>
                {Array.isArray(leads) &&
                  leads.map(l => (
                    <option key={l.user_id} value={l.user_id}>
                      {l.name}
                    </option>
                  ))}
              </select>

          </div>
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
            <button className="btn" type="submit">เพิ่มแผนก</button>
        </div>
      </form>

      
    </div>
  );
}
