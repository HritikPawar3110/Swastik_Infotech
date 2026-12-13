USE swastik_infotech;
CREATE INDEX idx_stock_movements_created_at ON stock_movements(created_at);
CREATE INDEX idx_purchases_supplier_date ON purchases(supplier_id,purchase_date);
CREATE INDEX idx_purchase_items_product ON purchase_items(product_id);
