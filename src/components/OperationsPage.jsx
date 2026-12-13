import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../services/api.js";
import { Plus, Search, RefreshCw, Package, Headset, BriefcaseBusiness, AlertTriangle } from "lucide-react";

const cfg = {
 Projects: { endpoint:"projects", title:"Projects & Installation", subtitle:"Schedule CCTV installations and track delivery.", icon:BriefcaseBusiness },
 Technicians: { endpoint:"technicians", title:"Technicians", subtitle:"Manage field technicians and their skills.", icon:Headset },
 Inventory: { endpoint:"products", title:"Products & Inventory", subtitle:"Track cameras, DVR/NVR, HDDs, cables and stock.", icon:Package }
};

export default function OperationsPage({ module, token, customers=[] }) {
 const meta=cfg[module], Icon=meta.icon;
 const [rows,setRows]=useState([]),[search,setSearch]=useState(""),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[toast,setToast]=useState("");
 const [form,setForm]=useState({}),[technicians,setTechnicians]=useState([]),[executionProject,setExecutionProject]=useState(null),[checklist,setChecklist]=useState([]),[materials,setMaterials]=useState([]),[products,setProducts]=useState([]),[materialForm,setMaterialForm]=useState({productId:"",quantity:1,notes:""});
 const load=async()=>{setBusy(true);setError("");try{const r=await apiRequest(`/operations/${meta.endpoint}`,{token});setRows(r.records||[]);if(module==="Projects"){const t=await apiRequest("/operations/technicians",{token});setTechnicians((t.records||[]).filter(x=>x.status==="Active"));}}catch(e){setError(e.message);}finally{setBusy(false);}};
 useEffect(()=>{load();},[module]);
 const filtered=useMemo(()=>rows.filter(r=>Object.values(r).join(" ").toLowerCase().includes(search.toLowerCase())),[rows,search]);
 const set=(k,v)=>setForm(p=>({...p,[k]:v}));
 const submit=async e=>{e.preventDefault();setBusy(true);setError("");try{
  let body=form;
  if(module==="Projects") body={...form,customerId:Number(form.customerId),estimatedAmount:Number(form.estimatedAmount||0),technicianIds:(form.technicianIds||[]).map(Number)};
  if(module==="Inventory") body={...form,purchasePrice:Number(form.purchasePrice||0),sellingPrice:Number(form.sellingPrice||0),quantity:Number(form.quantity||0),reorderLevel:Number(form.reorderLevel||0)};
  const r=await apiRequest(`/operations/${meta.endpoint}`,{method:"POST",token,body:JSON.stringify(body)});
  setRows(p=>[r.record,...p]);setShow(false);setForm({});setToast("Saved successfully");setTimeout(()=>setToast(""),2500);
 }catch(e){setError(e.message);}finally{setBusy(false);}};
 const status=async(id,value)=>{try{await apiRequest(`/operations/projects/${id}/status`,{method:"PATCH",token,body:JSON.stringify({status:value})});setRows(p=>p.map(x=>x.id===id?{...x,status:value}:x));}catch(e){setError(e.message);}};
 return <section className="panel" style={{padding:20}}>
  <div className="page-heading"><div><div className="eyebrow">SWASTIK INFOTECH · OPERATIONS</div><h1>{meta.title}</h1><p>{meta.subtitle}</p></div><div className="heading-actions"><button className="btn btn-ghost" onClick={load}><RefreshCw size={16}/> Refresh</button><button className="btn btn-primary" onClick={()=>{setForm({});setShow(true);}}><Plus size={17}/> Add {module==="Projects"?"project":module==="Technicians"?"technician":"product"}</button></div></div>
  <div className="lead-summary"><div><span>Total records</span><strong>{rows.length}</strong></div>{module==="Inventory"&&<><div><span>Low stock</span><strong>{rows.filter(x=>Number(x.quantity)<=Number(x.reorder_level)).length}</strong></div><div><span>Stock units</span><strong>{rows.reduce((n,x)=>n+Number(x.quantity||0),0)}</strong></div></>}{module==="Projects"&&<><div><span>In progress</span><strong>{rows.filter(x=>x.status==="In Progress").length}</strong></div><div><span>Completed</span><strong>{rows.filter(x=>x.status==="Completed").length}</strong></div></>}</div>
  <div className="table-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${module.toLowerCase()}...`}/></div></div>
  {error&&<div className="info-strip error-strip"><AlertTriangle size={16}/>{error}</div>}{toast&&<div className="info-strip">{toast}</div>}
  <div className="table-scroll"><table className="data-table"><thead><tr>{module==="Projects"?<><th>PROJECT</th><th>CUSTOMER</th><th>DATE</th><th>VALUE</th><th>STATUS</th><th>EXECUTION</th></>:module==="Technicians"?<><th>TECHNICIAN</th><th>PHONE</th><th>SKILLS</th><th>STATUS</th></>:<><th>PRODUCT</th><th>CATEGORY / BRAND</th><th>SELL PRICE</th><th>QUANTITY</th><th>STOCK</th></>}</tr></thead><tbody>
  {filtered.map(r=><tr key={r.id}>{module==="Projects"?<><td><strong>{r.title}</strong><span style={{display:"block",color:"var(--muted)"}}>{r.project_code}</span></td><td>{r.customer_name}</td><td>{r.scheduled_date?String(r.scheduled_date).slice(0,10):"Not scheduled"}</td><td>₹{Number(r.estimated_amount||0).toLocaleString("en-IN")}</td><td><select value={r.status} onChange={e=>status(r.id,e.target.value)}>{["Planned","Scheduled","In Progress","Completed","On Hold","Cancelled"].map(s=><option key={s}>{s}</option>)}</select></td><td><button className="btn btn-ghost" type="button" onClick={async()=>{setExecutionProject(r);setBusy(true);try{const [cl,ma,pr]=await Promise.all([apiRequest(`/operations/projects/${r.id}/checklist`,{token}),apiRequest(`/operations/projects/${r.id}/materials`,{token}),apiRequest("/operations/products",{token})]);setChecklist(cl.items||[]);setMaterials(ma.materials||[]);setProducts(pr.records||[]);setMaterialForm({productId:"",quantity:1,notes:""});}catch(e){setError(e.message);}finally{setBusy(false);}}}>Checklist / Materials</button></td></>:module==="Technicians"?<><td><strong>{r.full_name}</strong><span style={{display:"block",color:"var(--muted)"}}>{r.technician_code}</span></td><td>{r.phone}</td><td>{r.skills||"—"}</td><td>{r.status}</td></>:<><td><strong>{r.product_name}</strong><span style={{display:"block",color:"var(--muted)"}}>{r.product_code}</span></td><td>{r.category}{r.brand?` / ${r.brand}`:""}</td><td>₹{Number(r.selling_price||0).toLocaleString("en-IN")}</td><td>{r.quantity} {r.unit}</td><td>{Number(r.quantity)<=Number(r.reorder_level)?<span className="status-badge">Low stock</span>:"Healthy"}</td></>}</tr>)}
  </tbody></table></div>{!filtered.length&&<div className="empty-state">{busy?"Loading records...":"No records yet. Add your first record."}</div>}
  {show&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setShow(false)}><form className="modal-card" onSubmit={submit}><div className="modal-head"><div><span className="eyebrow">OPERATIONS</span><h2>Add {module==="Projects"?"project":module==="Technicians"?"technician":"product"}</h2><p>Information is saved in your MySQL database.</p></div><button type="button" className="icon-btn" onClick={()=>setShow(false)}>×</button></div><div className="form-grid">
  {module==="Projects"?<>
   <label>Project title *<input required value={form.title||""} onChange={e=>set("title",e.target.value)} placeholder="e.g. 8-camera shop installation"/></label>
   <label>Customer *<select required value={form.customerId||""} onChange={e=>set("customerId",e.target.value)}><option value="">Select customer</option>{customers.map(c=><option key={c.id} value={c.id}>{c.full_name} — {c.phone}</option>)}</select></label>
   <label>Service type<select value={form.serviceType||"CCTV Installation"} onChange={e=>set("serviceType",e.target.value)}><option>CCTV Installation</option><option>CCTV Repair</option><option>Camera Upgrade</option><option>AMC</option></select></label>
   <label>Scheduled date<input type="date" value={form.scheduledDate||""} onChange={e=>set("scheduledDate",e.target.value)}/></label>
   <label className="full-field">Assign technicians
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:8,marginTop:8}}>
     {technicians.map(t=><label key={t.id} style={{display:"flex",alignItems:"center",gap:8,fontWeight:500}}><input type="checkbox" checked={(form.technicianIds||[]).includes(String(t.id))} onChange={e=>set("technicianIds",e.target.checked?[...(form.technicianIds||[]),String(t.id)]:(form.technicianIds||[]).filter(id=>id!==String(t.id)))}/>{t.full_name} — {t.phone}</label>)}
     {!technicians.length&&<span>No active technicians yet. Add a technician first.</span>}
    </div>
   </label>
   <label>Estimated amount (₹)<input type="number" min="0" value={form.estimatedAmount||""} onChange={e=>set("estimatedAmount",e.target.value)}/></label>
   <label>Site address<input value={form.siteAddress||""} onChange={e=>set("siteAddress",e.target.value)}/></label>
   <label className="full-field">Notes<textarea value={form.notes||""} onChange={e=>set("notes",e.target.value)}/></label>
  </>:module==="Technicians"?<>
   <label>Full name *<input required value={form.fullName||""} onChange={e=>set("fullName",e.target.value)}/></label>
   <label>Phone *<input required value={form.phone||""} onChange={e=>set("phone",e.target.value)}/></label>
   <label>Email<input type="email" value={form.email||""} onChange={e=>set("email",e.target.value)}/></label>
   <label>Skills<input value={form.skills||""} onChange={e=>set("skills",e.target.value)} placeholder="CCTV, networking, cabling"/></label>
   <label>Status<select value={form.status||"Active"} onChange={e=>set("status",e.target.value)}><option>Active</option><option>Inactive</option></select></label>
   <label className="full-field">Notes<textarea value={form.notes||""} onChange={e=>set("notes",e.target.value)}/></label>
  </>:<>
   <label>Product name *<input required value={form.productName||""} onChange={e=>set("productName",e.target.value)} placeholder="4MP IP Camera"/></label>
   <label>Category *<select value={form.category||"Camera"} onChange={e=>set("category",e.target.value)}>{["Camera","DVR","NVR","HDD","Cable","Power Supply","Accessories","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
   <label>Brand<input value={form.brand||""} onChange={e=>set("brand",e.target.value)} placeholder="Hikvision / CP Plus"/></label>
   <label>Unit<input value={form.unit||"pcs"} onChange={e=>set("unit",e.target.value)}/></label>
   <label>Purchase price<input type="number" min="0" value={form.purchasePrice||""} onChange={e=>set("purchasePrice",e.target.value)}/></label>
   <label>Selling price<input type="number" min="0" value={form.sellingPrice||""} onChange={e=>set("sellingPrice",e.target.value)}/></label>
   <label>Opening quantity<input type="number" min="0" value={form.quantity||"0"} onChange={e=>set("quantity",e.target.value)}/></label>
   <label>Reorder level<input type="number" min="0" value={form.reorderLevel||"0"} onChange={e=>set("reorderLevel",e.target.value)}/></label>
   <label className="full-field">Notes<textarea value={form.notes||""} onChange={e=>set("notes",e.target.value)}/></label>
  </>}
  </div><div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={()=>setShow(false)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={busy}><Plus size={16}/> Save record</button></div></form></div>}
  {executionProject&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setExecutionProject(null)}><div className="modal-card" style={{maxWidth:760}}><div className="modal-head"><div><span className="eyebrow">PROJECT EXECUTION</span><h2>{executionProject.title}</h2><p>Installation checklist and project material usage.</p></div><button type="button" className="icon-btn" onClick={()=>setExecutionProject(null)}>×</button></div>
   <h3>Installation checklist</h3><div style={{display:"grid",gap:10}}>{checklist.map(item=><label key={item.id} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:"1px solid var(--line)"}}><input type="checkbox" checked={Boolean(item.is_completed)} onChange={async e=>{const checked=e.target.checked;try{await apiRequest(`/operations/projects/${executionProject.id}/checklist/${item.id}`,{method:"PATCH",token,body:JSON.stringify({isCompleted:checked,notes:item.notes||""})});setChecklist(p=>p.map(x=>x.id===item.id?{...x,is_completed:checked}:x));}catch(err){setError(err.message);}}}/><span>{item.item_label}</span><span style={{marginLeft:"auto",color:"var(--muted)",fontSize:12}}>{item.is_required?"Required":"Optional"}</span></label>)}</div>
   <h3 style={{marginTop:24}}>Record material usage</h3><form onSubmit={async e=>{e.preventDefault();try{const r=await apiRequest(`/operations/projects/${executionProject.id}/materials`,{method:"POST",token,body:JSON.stringify({productId:Number(materialForm.productId),quantity:Number(materialForm.quantity),notes:materialForm.notes})});setMaterials(p=>[{id:r.materialId,product_id:Number(materialForm.productId),quantity:Number(materialForm.quantity),notes:materialForm.notes,product_name:products.find(x=>x.id===Number(materialForm.productId))?.product_name||"Product",created_at:new Date().toISOString()},...p]);setProducts(p=>p.map(x=>x.id===Number(materialForm.productId)?{...x,quantity:r.remainingStock}:x));setMaterialForm({productId:"",quantity:1,notes:""});setToast("Material recorded; stock deducted.");}catch(err){setError(err.message);}}} className="form-grid">
    <label>Product<select required value={materialForm.productId} onChange={e=>setMaterialForm(p=>({...p,productId:e.target.value}))}><option value="">Select product</option>{products.map(p=><option key={p.id} value={p.id}>{p.product_name} — available {p.quantity} {p.unit}</option>)}</select></label>
    <label>Quantity<input type="number" min="1" required value={materialForm.quantity} onChange={e=>setMaterialForm(p=>({...p,quantity:e.target.value}))}/></label>
    <label className="full-field">Notes<input value={materialForm.notes} onChange={e=>setMaterialForm(p=>({...p,notes:e.target.value}))} placeholder="Optional usage note"/></label>
    <div className="full-field"><button className="btn btn-primary" type="submit">Record usage & deduct stock</button></div>
   </form>
   <h3 style={{marginTop:24}}>Materials already used</h3>{materials.length?<div className="table-scroll"><table className="data-table"><thead><tr><th>PRODUCT</th><th>QUANTITY</th><th>NOTES</th><th>DATE</th></tr></thead><tbody>{materials.map(m=><tr key={m.id}><td>{m.product_name}</td><td>{m.quantity}</td><td>{m.notes||"—"}</td><td>{String(m.created_at).slice(0,10)}</td></tr>)}</tbody></table></div>:<p>No materials recorded for this project.</p>}
   <div className="modal-footer"><button className="btn btn-ghost" onClick={()=>setExecutionProject(null)}>Close</button></div>
  </div></div>}
 </section>;
}
