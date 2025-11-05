
'use client'
import { useEffect } from 'react'

export default function Page(){
    useEffect(() => {
    window.location.href = 'http://localhost:3000/login'
  }, [])
  return (<main className="content" style={{maxWidth:960,margin:'12px auto'}}>
    {/* <h2 style={{color:'#0f2f75'}}>เลือกบทบาทเพื่อทดสอบ</h2>
    <div style={{display:'flex',gap:12,marginTop:12}}>
      <a className="btn" href="/login">Login</a>
      <a className="btn" href="/register">Register</a>
      <a className="btn" href="/dashboard">Dashboard (with cookie)</a>
    </div> */}
  </main>)
}
