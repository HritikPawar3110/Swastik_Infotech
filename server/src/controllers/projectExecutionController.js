import { pool } from "../config/database.js";

const defaultChecklist = [
  ["site-survey","Site survey and camera positions confirmed",true,10],
  ["customer-approval","Customer approved camera locations",true,20],
  ["cabling","Cabling and conduit completed",true,30],
  ["camera-install","Cameras installed and secured",true,40],
  ["recorder-setup","DVR/NVR and storage configured",true,50],
  ["remote-view","Mobile / remote viewing tested",true,60],
  ["recording-test","Live view and playback tested",true,70],
  ["handover","Customer handover and demo completed",true,80]
];

async function projectExists(id) {
  const [rows] = await pool.execute("SELECT id FROM projects WHERE id=?", [id]);
  return rows.length > 0;
}

export async function getProjectChecklist(req,res,next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({message:"Invalid project id"});
    if (!await projectExists(id)) return res.status(404).json({message:"Project not found"});
    for (const [key,label,required,sort] of defaultChecklist) {
      await pool.execute(
        "INSERT IGNORE INTO project_checklist_items(project_id,item_key,item_label,is_required,sort_order) VALUES(?,?,?,?,?)",
        [id,key,label,required,sort]
      );
    }
    const [items] = await pool.execute(
      "SELECT id,item_key,item_label,is_required,is_completed,completed_by,completed_at,notes,sort_order FROM project_checklist_items WHERE project_id=? ORDER BY sort_order,id",
      [id]
    );
    res.json({items});
  } catch(error) { next(error); }
}

export async function updateProjectChecklistItem(req,res,next) {
  try {
    const id=Number(req.params.id), itemId=Number(req.params.itemId);
    const completed=Boolean(req.body?.isCompleted);
    const notes=String(req.body?.notes||"").trim().slice(0,500)||null;
    if(!Number.isSafeInteger(id)||id<1||!Number.isSafeInteger(itemId)||itemId<1) return res.status(400).json({message:"Invalid project or checklist item"});
    const [result]=await pool.execute(
      "UPDATE project_checklist_items SET is_completed=?,completed_by=?,completed_at=?,notes=? WHERE id=? AND project_id=?",
      [completed,completed?req.user.sub:null,completed?new Date():null,notes,itemId,id]
    );
    if(!result.affectedRows) return res.status(404).json({message:"Checklist item not found"});
    res.json({message:"Checklist updated"});
  } catch(error) { next(error); }
}

export async function listProjectMaterials(req,res,next) {
  try {
    const id=Number(req.params.id);
    if(!Number.isSafeInteger(id)||id<1) return res.status(400).json({message:"Invalid project id"});
    const [rows]=await pool.execute(
      `SELECT pm.id,pm.product_id,pm.quantity,pm.unit_cost,pm.notes,pm.created_at,p.product_name,p.product_code,p.unit,u.full_name AS recorded_by_name
       FROM project_materials pm JOIN products p ON p.id=pm.product_id JOIN users u ON u.id=pm.recorded_by
       WHERE pm.project_id=? ORDER BY pm.created_at DESC`,[id]
    );
    res.json({materials:rows});
  } catch(error) { next(error); }
}

export async function consumeProjectMaterial(req,res,next) {
  let connection;
  try {
    connection=await pool.getConnection();
    const projectId=Number(req.params.id), productId=Number(req.body?.productId), quantity=Number(req.body?.quantity);
    const notes=String(req.body?.notes||"").trim().slice(0,500)||null;
    if(!Number.isSafeInteger(projectId)||projectId<1||!Number.isSafeInteger(productId)||productId<1||!Number.isSafeInteger(quantity)||quantity<1) {
      return res.status(400).json({message:"Choose a product and enter a whole quantity greater than zero"});
    }
    await connection.beginTransaction();
    const [projects]=await connection.execute("SELECT id FROM projects WHERE id=? FOR UPDATE",[projectId]);
    if(!projects.length) { await connection.rollback(); return res.status(404).json({message:"Project not found"}); }
    const [products]=await connection.execute("SELECT id,product_name,quantity,purchase_price FROM products WHERE id=? FOR UPDATE",[productId]);
    if(!products.length) { await connection.rollback(); return res.status(404).json({message:"Product not found"}); }
    const product=products[0];
    if(Number(product.quantity)<quantity) {
      await connection.rollback();
      return res.status(409).json({message:`Insufficient stock. Available: ${product.quantity}`});
    }
    const unitCost=Number(product.purchase_price||0);
    const [material]=await connection.execute(
      "INSERT INTO project_materials(project_id,product_id,quantity,unit_cost,notes,recorded_by) VALUES(?,?,?,?,?,?)",
      [projectId,productId,quantity,unitCost,notes,req.user.sub]
    );
    await connection.execute("UPDATE products SET quantity=quantity-? WHERE id=?",[quantity,productId]);
    await connection.execute(
      "INSERT INTO stock_movements(product_id,movement_type,quantity,reference_note,created_by,project_id,project_material_id) VALUES(?,'Stock Out',?,?,?,?,?)",
      [productId,quantity,`Project #${projectId} material consumption`,req.user.sub,projectId,material.insertId]
    );
    await connection.commit();
    res.status(201).json({message:"Material recorded and stock deducted",materialId:material.insertId,remainingStock:Number(product.quantity)-quantity});
  } catch(error) {
    try { await connection.rollback(); } catch {}
    next(error);
  } finally { connection?.release(); }
}
