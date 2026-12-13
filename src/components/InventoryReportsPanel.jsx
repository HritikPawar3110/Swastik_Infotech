import { useEffect,useState } from "react";
import { apiRequest } from "../services/api.js";
import { BarChart3,RefreshCw,AlertTriangle } from "lucide-react";
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
export default function InventoryReportsPanel({token}){
 const [data,setData]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const load=async()=>{setBusy(true);setError("");try{setData(await apiRequest("/operations/inventory/reports",{token}));}catch(e){setError(e.message);}finally{setBusy(false);}};
 useEffect(()=>{load();},[token]);
 const s=data?.summary||{};
 return <section className="panel" style={{marginTop:18,padding:18}}>
  <div className="panel-heading"><div><h3><BarChart3 size={17} style={{verticalAlign:"middle",marginRight:7}}/>Inventory reports</h3><p>Stock value, reorder needs, supplier spend and purchase trends.</p></div><button className="btn btn-ghost" onClick={load} disabled={busy}><RefreshCw size={15}/> Refresh reports</button></div>
  {error&&<div className="info-strip error-strip"><AlertTriangle size={16}/>{error}</div>}
  {data&&<><div className="lead-summary">
   <div><span>Stock cost value</span><strong>{money(s.stock_cost_value)}</strong></div>
   <div><span>Potential sales value</span><strong>{money(s.potential_sales_value)}</strong></div>
   <div><span>Low stock products</span><strong>{s.low_stock_products||0}</strong></div>
   <div><span>Out of stock</span><strong>{s.out_of_stock_products||0}</strong></div>
   <div><span>Total products / units</span><strong>{s.total_products||0} / {s.total_units||0}</strong></div>
  </div>
  <h3 style={{marginTop:22}}>Reorder report</h3><div className="table-scroll"><table className="data-table"><thead><tr><th>PRODUCT</th><th>AVAILABLE</th><th>REORDER LEVEL</th><th>SUGGESTED QTY</th><th>STOCK COST</th></tr></thead><tbody>{(data.lowStock||[]).map(p=><tr key={p.id}><td><strong>{p.product_name}</strong><span style={{display:"block",color:"var(--muted)"}}>{p.product_code} · {p.category}</span></td><td>{p.quantity} {p.unit}</td><td>{p.reorder_level}</td><td>{p.suggested_reorder_quantity} {p.unit}</td><td>{money(Number(p.quantity)*Number(p.purchase_price))}</td></tr>)}</tbody></table></div>{!data.lowStock?.length&&<div className="empty-state">No products currently below reorder level.</div>}
  <h3 style={{marginTop:22}}>Supplier purchase summary</h3><div className="table-scroll"><table className="data-table"><thead><tr><th>SUPPLIER</th><th>PURCHASES</th><th>TOTAL SPEND</th><th>LAST PURCHASE</th></tr></thead><tbody>{(data.supplierSpend||[]).map(s=><tr key={s.id}><td>{s.supplier_name}</td><td>{s.purchase_count}</td><td>{money(s.total_spend)}</td><td>{s.last_purchase_date?String(s.last_purchase_date).slice(0,10):"—"}</td></tr>)}</tbody></table></div>
  <h3 style={{marginTop:22}}>Monthly purchases (last 12 months)</h3><div className="table-scroll"><table className="data-table"><thead><tr><th>MONTH</th><th>ENTRIES</th><th>SUBTOTAL</th><th>TAX</th><th>TOTAL</th></tr></thead><tbody>{(data.monthlyPurchases||[]).map(p=><tr key={p.month}><td>{p.month}</td><td>{p.purchase_count}</td><td>{money(p.subtotal)}</td><td>{money(p.tax_amount)}</td><td>{money(p.total_amount)}</td></tr>)}</tbody></table></div>
  <h3 style={{marginTop:22}}>Stock movements · last 30 days</h3><div className="table-scroll"><table className="data-table"><thead><tr><th>MOVEMENT</th><th>ENTRIES</th><th>QUANTITY</th></tr></thead><tbody>{(data.movementSummary||[]).map(m=><tr key={m.movement_type}><td>{m.movement_type}</td><td>{m.entries}</td><td>{m.total_quantity}</td></tr>)}</tbody></table></div>
  <p style={{color:"var(--muted)",fontSize:12,marginTop:12}}>Generated: {new Date(data.generatedAt).toLocaleString("en-IN")}. Stock valuation uses current product purchase prices; it is an operational estimate.</p>
  </>}
 </section>;
}
