import { pool } from "../config/database.js";
import { log } from "../utils/logger.js";

export async function listSuppliers(_req,res,next) {
 try {
  const [rows]=await pool.execute("SELECT * FROM suppliers ORDER BY created_at DESC LIMIT 500");
  res.json({suppliers:rows});
 } catch(e){next(e);}
}

export async function createSupplier(req,res,next) {
 try {
  const b=req.body||{}, name=String(b.supplierName||"").trim(), phone=String(b.phone||"").trim();
  if(!name||!phone) return res.status(400).json({message:"Supplier name and phone are required"});
  const code="SW-SUP-"+Date.now().toString().slice(-9);
  const [r]=await pool.execute(
   "INSERT INTO suppliers(supplier_code,supplier_name,phone,email,gstin,address,notes,status) VALUES(?,?,?,?,?,?,?,?)",
   [code,name,phone,String(b.email||"").trim()||null,String(b.gstin||"").trim().toUpperCase()||null,String(b.address||"").trim()||null,String(b.notes||"").trim()||null,b.status==="Inactive"?"Inactive":"Active"]
  );
  const [rows]=await pool.execute("SELECT * FROM suppliers WHERE id=?",[r.insertId]);
  res.status(201).json({supplier:rows[0]});
 } catch(e){if(e.code==="ER_DUP_ENTRY")return res.status(409).json({message:"Supplier phone or code already exists"});next(e);}
}

export async function listPurchases(_req,res,next) {
 try {
  const [rows]=await pool.execute(`SELECT p.id,p.purchase_no,p.supplier_invoice_no,p.purchase_date,p.subtotal,p.tax_amount,p.total_amount,p.notes,p.created_at,s.supplier_name,s.phone AS supplier_phone,u.full_name AS created_by_name,
   (SELECT COUNT(*) FROM purchase_items pi WHERE pi.purchase_id=p.id) AS item_count
   FROM purchases p JOIN suppliers s ON s.id=p.supplier_id JOIN users u ON u.id=p.created_by
   ORDER BY p.purchase_date DESC,p.id DESC LIMIT 500`);
  res.json({purchases:rows});
 } catch(e){next(e);}
}

export async function createPurchase(req,res,next) {
 let conn;
 try {
  conn=await pool.getConnection();
  const b=req.body||{}, supplierId=Number(b.supplierId), items=Array.isArray(b.items)?b.items:[];
  const tax=Number(b.taxAmount||0);
  if(!Number.isSafeInteger(supplierId)||supplierId<1||!items.length||!Number.isFinite(tax)||tax<0)
   return res.status(400).json({message:"Choose a supplier and add at least one valid item"});
  const normalized=[];
  for(const item of items){
   const productId=Number(item.productId), quantity=Number(item.quantity), unitCost=Number(item.unitCost);
   if(!Number.isSafeInteger(productId)||productId<1||!Number.isSafeInteger(quantity)||quantity<1||!Number.isFinite(unitCost)||unitCost<0)
    return res.status(400).json({message:"Each item needs a product, whole quantity and valid unit cost"});
   normalized.push({productId,quantity,unitCost});
  }
  await conn.beginTransaction();
  const [supplier]=await conn.execute("SELECT id FROM suppliers WHERE id=? AND status='Active' FOR UPDATE",[supplierId]);
  if(!supplier.length){await conn.rollback();return res.status(400).json({message:"Select an active supplier"});}
  const productIds=[...new Set(normalized.map(x=>x.productId))];
  const [products]=await conn.query("SELECT id,product_name,quantity FROM products WHERE id IN (?) FOR UPDATE",[productIds]);
  if(products.length!==productIds.length){await conn.rollback();return res.status(400).json({message:"One or more selected products do not exist"});}
  const subtotal=normalized.reduce((sum,x)=>sum+x.quantity*x.unitCost,0);
  const total=subtotal+tax;
  const purchaseNo="SW-PUR-"+Date.now().toString().slice(-9);
  const purchaseDate=String(b.purchaseDate||new Date().toISOString().slice(0,10));
  const [purchase]=await conn.execute(
   "INSERT INTO purchases(purchase_no,supplier_id,supplier_invoice_no,purchase_date,subtotal,tax_amount,total_amount,notes,created_by) VALUES(?,?,?,?,?,?,?,?,?)",
   [purchaseNo,supplierId,String(b.supplierInvoiceNo||"").trim()||null,purchaseDate,subtotal,tax,total,String(b.notes||"").trim()||null,req.user.sub]
  );
  for(const item of normalized){
   const lineTotal=item.quantity*item.unitCost;
   await conn.execute("INSERT INTO purchase_items(purchase_id,product_id,quantity,unit_cost,line_total) VALUES(?,?,?,?,?)",[purchase.insertId,item.productId,item.quantity,item.unitCost,lineTotal]);
   await conn.execute("UPDATE products SET quantity=quantity+?,purchase_price=? WHERE id=?",[item.quantity,item.unitCost,item.productId]);
   await conn.execute("INSERT INTO stock_movements(product_id,movement_type,quantity,reference_note,created_by) VALUES(?,'Stock In',?,?,?)",[item.productId,item.quantity,(`Purchase ${purchaseNo}`+(b.supplierInvoiceNo? ` / Invoice ${String(b.supplierInvoiceNo).slice(0,60)}`:"")).slice(0,255),req.user.sub]);
  }
  await conn.commit();
  log("info","inventory.purchase.created",{requestId:req.requestId,userId:req.user.sub,purchaseId:purchase.insertId,purchaseNo,supplierId,itemCount:normalized.length,subtotal,taxAmount:tax,totalAmount:total});
  res.status(201).json({message:"Purchase saved and stock updated",purchaseId:purchase.insertId,purchaseNo,subtotal,taxAmount:tax,totalAmount:total});
 } catch(e){try{await conn.rollback();}catch{}next(e);}
 finally{conn?.release();}
}
