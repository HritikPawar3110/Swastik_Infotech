import { pool } from "../config/database.js";
import { log } from "../utils/logger.js";

export async function listStockMovements(req,res,next) {
 try {
  const [rows]=await pool.execute(`SELECT sm.id,sm.product_id,sm.movement_type,sm.quantity,sm.reference_note,sm.project_id,sm.created_at,p.product_name,p.product_code,p.unit,u.full_name AS created_by_name
   FROM stock_movements sm JOIN products p ON p.id=sm.product_id JOIN users u ON u.id=sm.created_by
   ORDER BY sm.created_at DESC,sm.id DESC LIMIT 500`);
  res.json({movements:rows});
 } catch(e){next(e);}
}

export async function createStockMovement(req,res,next) {
 let conn;
 try {
  conn=await pool.getConnection();
  const productId=Number(req.body?.productId), quantity=Number(req.body?.quantity);
  const type=String(req.body?.movementType||"");
  const note=String(req.body?.referenceNote||"").trim().slice(0,255)||null;
  if(!Number.isSafeInteger(productId)||productId<1||!Number.isSafeInteger(quantity)||quantity<0||!["Stock In","Stock Out","Adjustment"].includes(type)||(type!=="Adjustment"&&quantity<1))
   return res.status(400).json({message:"Select a product, valid movement type and whole quantity greater than zero"});
  await conn.beginTransaction();
  const [rows]=await conn.execute("SELECT id,product_name,quantity FROM products WHERE id=? FOR UPDATE",[productId]);
  if(!rows.length){await conn.rollback();return res.status(404).json({message:"Product not found"});}
  const current=Number(rows[0].quantity);
  const next=type==="Stock In"?current+quantity:type==="Stock Out"?current-quantity:quantity;
  if(next<0){await conn.rollback();return res.status(409).json({message:"Insufficient stock. Available: "+current});}
  const delta=type==="Adjustment"?next-current:(type==="Stock In"?quantity:-quantity);
  await conn.execute("UPDATE products SET quantity=? WHERE id=?",[next,productId]);
  const [movement]=await conn.execute("INSERT INTO stock_movements(product_id,movement_type,quantity,reference_note,created_by) VALUES(?,?,?,?,?)",[productId,type,Math.abs(delta),note,req.user.sub]);
  await conn.commit();
  log("info","inventory.stock_movement.created",{requestId:req.requestId,userId:req.user.sub,productId,movementId:movement.insertId,movementType:type,quantity:Math.abs(delta),previousStock:current,currentStock:next});
  res.status(201).json({message:"Stock updated",movementId:movement.insertId,productId,previousStock:current,currentStock:next});
 } catch(e){try{await conn.rollback();}catch{} next(e);}
 finally{conn?.release();}
}
