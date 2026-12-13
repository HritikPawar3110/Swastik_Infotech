import { pool } from "../config/database.js";

const tables = {
  technicians: { table: "technicians", fields: ["fullName","phone","email","skills","status","notes"], columns: ["full_name","phone","email","skills","status","notes"], required: ["fullName","phone"], codeCol:"technician_code", prefix:"SW-TECH-" },
  products: { table: "products", fields: ["productName","category","brand","unit","purchasePrice","sellingPrice","quantity","reorderLevel","notes"], columns: ["product_name","category","brand","unit","purchase_price","selling_price","quantity","reorder_level","notes"], required: ["productName","category"], codeCol:"product_code", prefix:"SW-PRD-" }
};

export async function listOperations(req,res,next) {
 try {
  const { module } = req.params;
  if (module === "projects") {
   const [rows] = await pool.execute(
    `SELECT p.id,p.project_code,p.customer_id,p.title,p.service_type,p.site_address,p.scheduled_date,p.status,p.estimated_amount,p.notes,p.created_at,c.full_name AS customer_name,c.phone AS customer_phone,
     GROUP_CONCAT(t.full_name ORDER BY t.full_name SEPARATOR ', ') AS technician_names
     FROM projects p JOIN customers c ON c.id=p.customer_id
     LEFT JOIN project_technicians pt ON pt.project_id=p.id LEFT JOIN technicians t ON t.id=pt.technician_id
     GROUP BY p.id ORDER BY p.created_at DESC LIMIT 500`);
   return res.json({ records: rows });
  }
  const cfg=tables[module];
  if(!cfg) return res.status(404).json({message:"Unknown module"});
  const [rows]=await pool.execute(`SELECT * FROM ${cfg.table} ORDER BY created_at DESC LIMIT 500`);
  res.json({records:rows});
 } catch(e){next(e);}
}

export async function createOperation(req,res,next) {
 const {module}=req.params;
 try {
  const b=req.body||{};
  if(module==="projects") {
   if(!b.customerId || !String(b.title||"").trim()) return res.status(400).json({message:"Customer and project title are required"});
   const [c]=await pool.execute("SELECT id FROM customers WHERE id=?",[b.customerId]);
   if(!c.length) return res.status(400).json({message:"Choose a valid customer"});
   const code=`SW-PRJ-${Date.now().toString().slice(-9)}`;
   const [r]=await pool.execute(
    `INSERT INTO projects(project_code,customer_id,title,service_type,site_address,scheduled_date,status,estimated_amount,notes,created_by)
     VALUES(?,?,?,?,?,?,?,?,?,?)`,
    [code,b.customerId,String(b.title).trim(),b.serviceType||"CCTV Installation",b.siteAddress||null,b.scheduledDate||null,b.status||"Planned",Number(b.estimatedAmount||0),b.notes||null,req.user.sub]);
   if(Array.isArray(b.technicianIds) && b.technicianIds.length) {
    for(const id of b.technicianIds) await pool.execute("INSERT IGNORE INTO project_technicians(project_id,technician_id) VALUES(?,?)",[r.insertId,id]);
   }
   const [rows]=await pool.execute("SELECT p.*,c.full_name AS customer_name FROM projects p JOIN customers c ON c.id=p.customer_id WHERE p.id=?",[r.insertId]);
   return res.status(201).json({record:rows[0]});
  }
  const cfg=tables[module];
  if(!cfg) return res.status(404).json({message:"Unknown module"});
  for(const f of cfg.required) if(!String(b[f]??"").trim()) return res.status(400).json({message:`${f} is required`});
  const code=cfg.prefix+Date.now().toString().slice(-9);
  const defaults = {
    status: "Active",
    unit: "pcs",
    purchasePrice: 0,
    sellingPrice: 0,
    quantity: 0,
    reorderLevel: 0
  };
  const vals = cfg.fields.map(f => {
    if (b[f] !== undefined && b[f] !== "") return b[f];
    return Object.prototype.hasOwnProperty.call(defaults, f) ? defaults[f] : null;
  });
  const cols=[cfg.codeCol,...cfg.columns];
  if(module==="products") {
   const openingQty=Number(b.quantity||0);
   if(!Number.isSafeInteger(openingQty)||openingQty<0) return res.status(400).json({message:"Opening quantity must be a whole number of zero or more"});
   const conn=await pool.getConnection();
   try {
    await conn.beginTransaction();
    const [r]=await conn.execute(`INSERT INTO ${cfg.table}(${cols.join(",")}) VALUES(${cols.map(()=>"?").join(",")})`,[code,...vals]);
    if(openingQty>0) await conn.execute("INSERT INTO stock_movements(product_id,movement_type,quantity,reference_note,created_by) VALUES(?,'Stock In',?,?,?)",[r.insertId,openingQty,"Opening stock",req.user.sub]);
    const [rows]=await conn.execute(`SELECT * FROM ${cfg.table} WHERE id=?`,[r.insertId]);
    await conn.commit();
    return res.status(201).json({record:rows[0]});
   } catch(e) { try{await conn.rollback();}catch{} throw e; }
   finally { conn.release(); }
  }
  const [r]=await pool.execute(`INSERT INTO ${cfg.table}(${cols.join(",")}) VALUES(${cols.map(()=>"?").join(",")})`,[code,...vals]);
  const [rows]=await pool.execute(`SELECT * FROM ${cfg.table} WHERE id=?`,[r.insertId]);
  res.status(201).json({record:rows[0]});
 } catch(e) {
  if(e.code==="ER_DUP_ENTRY") return res.status(409).json({message:"A record with this phone or code already exists"});
  next(e);
 }
}

export async function changeProjectStatus(req,res,next) {
 try {
  const allowed=["Planned","Scheduled","In Progress","Completed","On Hold","Cancelled"];
  if(!allowed.includes(req.body.status)) return res.status(400).json({message:"Invalid project status"});
  const [r]=await pool.execute("UPDATE projects SET status=? WHERE id=?",[req.body.status,req.params.id]);
  if(!r.affectedRows) return res.status(404).json({message:"Project not found"});
  res.json({message:"Project status updated"});
 } catch(e){next(e);}
}
