import { pool } from "../config/database.js";

const round = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const today = () => new Date().toISOString().slice(0, 10);

function calculate(body) {
 const items = Array.isArray(body.items) ? body.items : [];
 if (!items.length) throw new Error("Add at least one item");
 const normalized = items.map((item) => {
  const description = String(item.description || "").trim();
  const quantity = Number(item.quantity);
  const unitPrice = Number(item.unitPrice);
  if (!description || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(unitPrice) || unitPrice < 0) throw new Error("Each item needs a description, valid quantity and non-negative price");
  return { productId: item.productId ? Number(item.productId) : null, description, quantity, unit: String(item.unit || "pcs").slice(0,30), unitPrice: round(unitPrice), lineTotal: round(quantity * unitPrice) };
 });
 const subtotal = round(normalized.reduce((sum, item) => sum + item.lineTotal, 0));
 const discount = round(Number(body.discountAmount || 0));
 const taxRate = Number(body.taxRate || 0);
 if (!Number.isFinite(discount) || discount < 0 || discount > subtotal || !Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) throw new Error("Invalid discount or tax rate");
 const taxable = round(subtotal - discount);
 const tax = round(taxable * taxRate / 100);
 return { items: normalized, subtotal, discount, taxRate, tax, total: round(taxable + tax) };
}

async function insertItems(conn, table, id, items) {
 for (const item of items) await conn.execute(
  `INSERT INTO ${table}( ${table === "quotation_items" ? "quotation_id" : "invoice_id"},product_id,description,quantity,unit,unit_price,line_total) VALUES(?,?,?,?,?,?,?)`,
  [id,item.productId,item.description,item.quantity,item.unit,item.unitPrice,item.lineTotal]
 );
}

export async function listQuotations(req,res,next) {
 try {
  const [rows] = await pool.execute(`SELECT q.*,c.full_name AS customer_name,c.phone AS customer_phone,
   (SELECT COUNT(*) FROM quotation_items qi WHERE qi.quotation_id=q.id) AS item_count
   FROM quotations q JOIN customers c ON c.id=q.customer_id ORDER BY q.created_at DESC LIMIT 500`);
  res.json({ quotations: rows });
 } catch(e){next(e);}
}

export async function createQuotation(req,res,next) {
 const conn = await pool.getConnection();
 try {
  const b=req.body||{};
  if(!b.customerId) return res.status(400).json({message:"Select a customer"});
  const totals=calculate(b);
  await conn.beginTransaction();
  const [customer]=await conn.execute("SELECT id FROM customers WHERE id=?",[b.customerId]);
  if(!customer.length){await conn.rollback();return res.status(400).json({message:"Customer not found"});}
  const code=`SW-QT-${Date.now().toString().slice(-9)}`;
  const [result]=await conn.execute(`INSERT INTO quotations(quotation_code,customer_id,project_id,issue_date,valid_until,status,subtotal,discount_amount,tax_rate,tax_amount,total_amount,notes,terms,created_by)
   VALUES(?,?,NULLIF(?,0),?,?,?,?,?,?,?,?,?,?,?)`,
   [code,Number(b.customerId),Number(b.projectId||0),b.issueDate||today(),b.validUntil||null,b.status==="Sent"?"Sent":"Draft",totals.subtotal,totals.discount,totals.taxRate,totals.tax,totals.total,b.notes||null,b.terms||null,req.user.sub]);
  await insertItems(conn,"quotation_items",result.insertId,totals.items);
  await conn.commit();
  const [rows]=await pool.execute("SELECT q.*,c.full_name AS customer_name,c.phone AS customer_phone FROM quotations q JOIN customers c ON c.id=q.customer_id WHERE q.id=?",[result.insertId]);
  res.status(201).json({quotation:rows[0]});
 } catch(e){await conn.rollback();if(e.message.startsWith("Add ")||e.message.startsWith("Each ")||e.message.startsWith("Invalid "))return res.status(400).json({message:e.message});next(e);}
 finally{conn.release();}
}

export async function getQuotation(req,res,next) {
 try {
  const [rows]=await pool.execute("SELECT q.*,c.full_name AS customer_name,c.phone AS customer_phone,c.address AS customer_address,c.location AS customer_location FROM quotations q JOIN customers c ON c.id=q.customer_id WHERE q.id=?",[req.params.id]);
  if(!rows.length)return res.status(404).json({message:"Quotation not found"});
  const [items]=await pool.execute("SELECT * FROM quotation_items WHERE quotation_id=? ORDER BY id",[req.params.id]);
  res.json({quotation:rows[0],items});
 } catch(e){next(e);}
}

export async function updateQuotationStatus(req,res,next) {
 try {
  const allowed=["Draft","Sent","Accepted","Rejected","Expired"];
  if(!allowed.includes(req.body.status))return res.status(400).json({message:"Invalid quotation status"});
  const [r]=await pool.execute("UPDATE quotations SET status=? WHERE id=?",[req.body.status,req.params.id]);
  if(!r.affectedRows)return res.status(404).json({message:"Quotation not found"});
  res.json({message:"Quotation status updated"});
 }catch(e){next(e);}
}

export async function listInvoices(req,res,next) {
 try {
  const [rows]=await pool.execute(`SELECT i.*,c.full_name AS customer_name,c.phone AS customer_phone,
   GREATEST(i.total_amount-i.paid_amount,0) AS balance_due
   FROM invoices i JOIN customers c ON c.id=i.customer_id ORDER BY i.created_at DESC LIMIT 500`);
  res.json({invoices:rows});
 }catch(e){next(e);}
}

export async function createInvoiceFromQuotation(req,res,next) {
 const conn=await pool.getConnection();
 try {
  await conn.beginTransaction();
  const [quotes]=await conn.execute("SELECT * FROM quotations WHERE id=? FOR UPDATE",[req.params.id]);
  if(!quotes.length){await conn.rollback();return res.status(404).json({message:"Quotation not found"});}
  const q=quotes[0];
  if(q.status!=="Accepted"){await conn.rollback();return res.status(400).json({message:"Mark the quotation as Accepted before creating an invoice"});}
  const [existing]=await conn.execute("SELECT id,invoice_code FROM invoices WHERE quotation_id=?",[q.id]);
  if(existing.length){await conn.rollback();return res.status(409).json({message:"An invoice already exists for this quotation",invoiceId:existing[0].id});}
  const code=`SW-INV-${Date.now().toString().slice(-9)}`;
  const [created]=await conn.execute(`INSERT INTO invoices(invoice_code,quotation_id,customer_id,issue_date,due_date,status,subtotal,discount_amount,tax_rate,tax_amount,total_amount,notes,terms,created_by)
   VALUES(?,?,?,?,?,'Unpaid',?,?,?,?,?,?,?,?)`,
   [code,q.id,q.customer_id,today(),req.body.dueDate||null,q.subtotal,q.discount_amount,q.tax_rate,q.tax_amount,q.total_amount,q.notes,q.terms,req.user.sub]);
  const [items]=await conn.execute("SELECT product_id,description,quantity,unit,unit_price,line_total FROM quotation_items WHERE quotation_id=?",[q.id]);
  await insertItems(conn,"invoice_items",created.insertId,items.map(x=>({productId:x.product_id,description:x.description,quantity:x.quantity,unit:x.unit,unitPrice:x.unit_price,lineTotal:x.line_total})));
  await conn.commit();
  res.status(201).json({invoiceId:created.insertId,invoiceCode:code,message:"Invoice created"});
 }catch(e){await conn.rollback();next(e);}finally{conn.release();}
}

export async function getInvoice(req,res,next) {
 try {
  const [rows]=await pool.execute("SELECT i.*,c.full_name AS customer_name,c.phone AS customer_phone,c.address AS customer_address,c.location AS customer_location,GREATEST(i.total_amount-i.paid_amount,0) AS balance_due FROM invoices i JOIN customers c ON c.id=i.customer_id WHERE i.id=?",[req.params.id]);
  if(!rows.length)return res.status(404).json({message:"Invoice not found"});
  const [items]=await pool.execute("SELECT * FROM invoice_items WHERE invoice_id=? ORDER BY id",[req.params.id]);
  const [payments]=await pool.execute("SELECT * FROM invoice_payments WHERE invoice_id=? ORDER BY payment_date DESC,id DESC",[req.params.id]);
  res.json({invoice:rows[0],items,payments});
 }catch(e){next(e);}
}

export async function addInvoicePayment(req,res,next) {
 const conn=await pool.getConnection();
 try {
  const amount=round(Number(req.body.amount));
  if(!Number.isFinite(amount)||amount<=0)return res.status(400).json({message:"Enter a valid payment amount"});
  await conn.beginTransaction();
  const [rows]=await conn.execute("SELECT id,total_amount,paid_amount FROM invoices WHERE id=? FOR UPDATE",[req.params.id]);
  if(!rows.length){await conn.rollback();return res.status(404).json({message:"Invoice not found"});}
  const inv=rows[0],balance=round(Number(inv.total_amount)-Number(inv.paid_amount));
  if(amount>balance){await conn.rollback();return res.status(400).json({message:"Payment exceeds the remaining balance"});}
  await conn.execute("INSERT INTO invoice_payments(invoice_id,amount,payment_date,payment_method,reference_number,notes,received_by) VALUES(?,?,?,?,?,?,?)",
   [inv.id,amount,req.body.paymentDate||today(),req.body.paymentMethod||"UPI",req.body.referenceNumber||null,req.body.notes||null,req.user.sub]);
  const paid=round(Number(inv.paid_amount)+amount);
  const status=paid>=Number(inv.total_amount)?"Paid":"Partially Paid";
  await conn.execute("UPDATE invoices SET paid_amount=?,status=? WHERE id=?",[paid,status,inv.id]);
  await conn.commit();
  res.status(201).json({message:"Payment recorded",paidAmount:paid,balanceDue:round(Number(inv.total_amount)-paid),status});
 }catch(e){await conn.rollback();next(e);}finally{conn.release();}
}
