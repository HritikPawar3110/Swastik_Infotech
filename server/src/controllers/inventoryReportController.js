import { pool } from "../config/database.js";

export async function getInventoryReport(req,res,next) {
 try {
  const [summaryRows]=await pool.execute(`SELECT COUNT(*) AS total_products,
   COALESCE(SUM(quantity),0) AS total_units,
   COALESCE(SUM(quantity*purchase_price),0) AS stock_cost_value,
   COALESCE(SUM(quantity*selling_price),0) AS potential_sales_value,
   COALESCE(SUM(CASE WHEN quantity<=reorder_level THEN 1 ELSE 0 END),0) AS low_stock_products,
   COALESCE(SUM(CASE WHEN quantity=0 THEN 1 ELSE 0 END),0) AS out_of_stock_products
   FROM products`);
  const [lowStock]=await pool.execute(`SELECT id,product_code,product_name,category,brand,unit,quantity,reorder_level,purchase_price,selling_price,
   GREATEST(reorder_level-quantity,0) AS suggested_reorder_quantity
   FROM products WHERE quantity<=reorder_level ORDER BY (quantity=0) DESC, (reorder_level-quantity) DESC,product_name LIMIT 500`);
  const [supplierSpend]=await pool.execute(`SELECT s.id,s.supplier_name,COUNT(p.id) AS purchase_count,
   COALESCE(SUM(p.total_amount),0) AS total_spend,MAX(p.purchase_date) AS last_purchase_date
   FROM suppliers s LEFT JOIN purchases p ON p.supplier_id=s.id
   GROUP BY s.id ORDER BY total_spend DESC,s.supplier_name LIMIT 20`);
  const [monthlyPurchases]=await pool.execute(`SELECT DATE_FORMAT(purchase_date,'%Y-%m') AS month,
   COUNT(*) AS purchase_count,COALESCE(SUM(subtotal),0) AS subtotal,
   COALESCE(SUM(tax_amount),0) AS tax_amount,COALESCE(SUM(total_amount),0) AS total_amount
   FROM purchases WHERE purchase_date>=DATE_SUB(CURDATE(),INTERVAL 11 MONTH)
   GROUP BY DATE_FORMAT(purchase_date,'%Y-%m') ORDER BY month`);
  const [movementSummary]=await pool.execute(`SELECT movement_type,COUNT(*) AS entries,COALESCE(SUM(quantity),0) AS total_quantity
   FROM stock_movements WHERE created_at>=DATE_SUB(NOW(),INTERVAL 30 DAY) GROUP BY movement_type`);
  res.json({summary:summaryRows[0],lowStock,supplierSpend,monthlyPurchases,movementSummary,generatedAt:new Date().toISOString()});
 } catch(error){next(error);}
}
