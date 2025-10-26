'use client';
import { useState, useEffect } from 'react';

export default function UserEditPanel() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [role, setRole] = useState('emp');
  const [deptName, setDeptName] = useState('');
  const [leads, setLeads] = useState([]);
  const [leadId, setLeadId] = useState('');

  const [employees, setEmployees] = useState([]);
  const [empId, setEmpId] = useState('');
  const [profile, setProfile] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    // ดึงรายชื่อ lead
    fetch('/api/user/list?role=lead')
      .then(res => res.json())
      .then(data => setLeads(data || []))
      .catch(() => setLeads([]));

    // ดึงรายชื่อ emp
    fetch('/api/user/list?role=emp')
      .then(res => res.json())
      .then(data => setEmployees(data || []))
      .catch(() => setEmployees([]));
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
    if (!deptName || !leadId) return alert('กรอกข้อมูลให้ครบ');
    const res = await fetch('/api/department/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ department_name: deptName, lead_id: leadId }),
    });
    const data = await res.json();
    alert(data.ok ? 'เพิ่มแผนกสำเร็จ' : data.error || 'เกิดข้อผิดพลาด');
  }

  

  return (
    <div className="settings" style={{ maxWidth: 720 }}>
      
      {/* เพิ่มบัญชี */}
      <form className="section" onSubmit={registerUser}>
        <h3>เพิ่มบัญชี</h3>
        <input className="input" placeholder="ชื่อ-สกุล" value={name} onChange={e => setName(e.target.value)} />
        <input className="input" placeholder="อีเมล" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="รหัสผ่าน" value={pass} onChange={e => setPass(e.target.value)} />
        <select className="input" value={role} onChange={e => setRole(e.target.value)}>
          <option value="emp">Employee</option>
          <option value="hr">HR</option>
          <option value="lead">Lead</option>
        </select>
        <button className="btn" type="submit">สร้างบัญชี</button>
      </form>

      {/* เพิ่มแผนก */}
      <form className="section" onSubmit={addDept}>
        <h3>เพิ่มแผนก</h3>
        <input className="input" placeholder="ชื่อแผนก" value={deptName} onChange={e => setDeptName(e.target.value)} />
        <select className="input" value={leadId} onChange={e => setLeadId(e.target.value)}>
          <option value="">เลือกหัวหน้าแผนก</option>
          {leads.map(l => (
            <option key={l.user_id} value={l.user_id}>{l.name}</option>
          ))}
        </select>
        <button className="btn" type="submit">เพิ่มแผนก</button>
      </form>

      
    </div>
  );
}
