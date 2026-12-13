USE swastik_infotech;

CREATE TABLE IF NOT EXISTS suppliers (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 supplier_code VARCHAR(40) NOT NULL UNIQUE,
 supplier_name VARCHAR(180) NOT NULL,
 phone VARCHAR(20) NOT NULL,
 email VARCHAR(190) NULL,
 gstin VARCHAR(20) NULL,
 address TEXT NULL,
 notes TEXT NULL,
 status ENUM('Active','Inactive') NOT NULL DEFAULT 'Active',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_suppliers_name(supplier_name),
 INDEX idx_suppliers_phone(phone)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS purchases (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 purchase_no VARCHAR(40) NOT NULL UNIQUE,
 supplier_id BIGINT UNSIGNED NOT NULL,
 supplier_invoice_no VARCHAR(80) NULL,
 purchase_date DATE NOT NULL,
 subtotal DECIMAL(14,2) NOT NULL DEFAULT 0,
 tax_amount DECIMAL(14,2) NOT NULL DEFAULT 0,
 total_amount DECIMAL(14,2) NOT NULL DEFAULT 0,
 notes TEXT NULL,
 created_by BIGINT UNSIGNED NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_purchases_date(purchase_date),
 CONSTRAINT fk_purchase_supplier FOREIGN KEY(supplier_id) REFERENCES suppliers(id),
 CONSTRAINT fk_purchase_creator FOREIGN KEY(created_by) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS purchase_items (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 purchase_id BIGINT UNSIGNED NOT NULL,
 product_id BIGINT UNSIGNED NOT NULL,
 quantity INT UNSIGNED NOT NULL,
 unit_cost DECIMAL(12,2) NOT NULL,
 line_total DECIMAL(14,2) NOT NULL,
 INDEX idx_purchase_items_purchase(purchase_id),
 CONSTRAINT fk_purchase_item_purchase FOREIGN KEY(purchase_id) REFERENCES purchases(id) ON DELETE CASCADE,
 CONSTRAINT fk_purchase_item_product FOREIGN KEY(product_id) REFERENCES products(id)
) ENGINE=InnoDB;
