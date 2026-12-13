import { useEffect, useState } from 'react';
import { apiRequest, API_BASE_URL } from './api/client';

const modules = ['CRM & Leads','Customers','Projects','Technicians','Inventory','Billing','Expenses','Service & AMC','Notifications'];
const stats = ['Active Projects','Open Leads','Low Stock Items','Pending Payments'];

function Login({ onLogin }) {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  async function submit(e){e.preventDefault();setError('');setBusy(true);try{
    const r=await fetch(API_BASE_URL+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
    const data=await r.json().catch(()=>({})); if(!r.ok)throw new Error(data.message||'Login failed');
    localStorage.setItem('swastik_token',data.token);localStorage.setItem('swastik_user',JSON.stringify({name:data.name,email:data.email,role:data.role}));onLogin({name:data.name,email:data.email,role:data.role});
  }catch(err){setError(err.message||'Unable to connect to server')}finally{setBusy(false)}}
  return <div className="login-page"><form className="login-card" onSubmit={submit}><div className="brand login-brand">SWASTIK <small>INFOTECH</small></div><span className="eyebrow">BUSINESS OPERATIONS PLATFORM</span><h1>Welcome back</h1><p>Sign in to manage your business workspace.</p><label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com"/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/></label>{error&&<div className="error">{error}</div>}<button className="primary" disabled={busy}>{busy?'Signing in…':'Sign in'}</button><small className="login-note">The first registered account becomes the administrator.</small></form></div>;
}

function Customers() {
  const empty={name:'',email:'',phone:'',address:'',notes:''};
  const [items,setItems]=useState([]); const [form,setForm]=useState(empty);
  const [editing,setEditing]=useState(null); const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false); const [error,setError]=useState(''); const [query,setQuery]=useState('');
  async function load(){setLoading(true);setError('');try{const data=await apiRequest('/api/customers');setItems(Array.isArray(data)?data:(data?.content||[]));}catch(e){setError(e.message)}finally{setLoading(false)}}
  useEffect(()=>{load()},[]);
  function startEdit(c){setEditing(c.id);setForm({name:c.name||'',email:c.email||'',phone:c.phone||'',address:c.address||'',notes:c.notes||''});}
  function reset(){setEditing(null);setForm(empty)}
  async function submit(e){e.preventDefault();setSaving(true);setError('');try{await apiRequest(editing?'/api/customers/'+editing:'/api/customers',{method:editing?'PUT':'POST',body:JSON.stringify(form)});reset();await load();}catch(e){setError(e.message)}finally{setSaving(false)}}
  async function archive(id){if(!window.confirm('Archive this customer?'))return;try{await apiRequest('/api/customers/'+id,{method:'DELETE'});await load()}catch(e){setError(e.message)}}
  const visible=items.filter(c=>[c.name,c.email,c.phone].some(v=>(v||'').toLowerCase().includes(query.toLowerCase())));
  return <div className="customer-page"><div className="section-head"><div><h2>Customer directory</h2><p>Manage customer contact details and records.</p></div><button className="secondary" onClick={load}>Refresh</button></div>
    <form className="customer-form" onSubmit={submit}><h3>{editing?'Edit customer':'Add customer'}</h3><div className="form-grid"><label>Full name *<input required maxLength="160" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Phone<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Email<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Address<input value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></label><label className="wide">Notes<textarea rows="2" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label></div><div className="form-actions"><button className="primary form-submit" disabled={saving}>{saving?'Saving…':editing?'Update customer':'Save customer'}</button>{editing&&<button type="button" className="secondary" onClick={reset}>Cancel</button>}</div></form>
    {error&&<div className="error customer-error">{error}</div>}<div className="list-head"><h3>Customers ({items.length})</h3><input className="search-input" placeholder="Search name, email or phone" value={query} onChange={e=>setQuery(e.target.value)}/></div>
    {loading?<p className="muted">Loading customers…</p>:visible.length===0?<div className="empty-state">No customers found. Add your first customer above.</div>:<div className="table-wrap"><table className="customer-table"><thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Address</th><th>Actions</th></tr></thead><tbody>{visible.map(c=><tr key={c.id}><td><b>{c.name}</b><small>{c.notes||''}</small></td><td>{c.phone||'—'}</td><td>{c.email||'—'}</td><td>{c.address||'—'}</td><td><button className="table-action" onClick={()=>startEdit(c)}>Edit</button><button className="table-action danger" onClick={()=>archive(c.id)}>Archive</button></td></tr>)}</tbody></table></div>}
  </div>;
}

export default function App(){
  const [active,setActive]=useState('Overview');
  const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('swastik_user')||'null')}catch{return null}});
  useEffect(()=>{const logout=()=>setUser(null);window.addEventListener('swastik:unauthorized',logout);return()=>window.removeEventListener('swastik:unauthorized',logout)},[]);
  function signOut(){localStorage.removeItem('swastik_token');localStorage.removeItem('swastik_user');setUser(null)}
  if(!user)return <Login onLogin={setUser}/>;
  return <div className="layout"><aside><div className="brand">SWASTIK<small>INFOTECH</small></div><p className="muted">WORKSPACE</p>{['Overview',...modules].map(m=><button className={active===m?'nav active':'nav'} key={m} onClick={()=>setActive(m)}>{m}</button>)}<div className="sidefoot">● Platform foundation</div></aside><main><header><div><small>SWASTIK INFOTECH / WORKSPACE</small><h1>{active}</h1></div><div className="profile">{user.name} · {user.role}<button onClick={signOut}>Sign out</button></div></header>
    {active==='Overview'?<><section className="hero"><small>OPERATIONS OVERVIEW</small><h2>Build better. Serve faster.</h2><p>Your CCTV business operations, organized in one workspace.</p></section><section className="stats">{stats.map(s=><article key={s}><span>{s}</span><strong>—</strong><small>Module integration pending</small></article>)}</section><h3>Business modules</h3><p className="muted">Independent services, one connected workspace.</p><section className="modules">{modules.map((m,i)=><button key={m} onClick={()=>setActive(m)}><span>{['◎','♙','▣','♧','▤','₹','↗','⌁','♢'][i]}</span><b>{m}</b><small>{m==='Customers'?'Customer directory　↗':'Module foundation　↗'}</small></button>)}</section></>:active==='Customers'?<Customers/>:<section className="placeholder"><h2>{active}</h2><p>This module has its own backend microservice. Domain screens and API integration are the next implementation phase.</p><button onClick={()=>setActive('Overview')}>Back to overview</button></section>}</main></div>;
}
