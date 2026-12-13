USE swastik_infotech;

CREATE TABLE IF NOT EXISTS quotations (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 quotation_code VARCHAR(40) NOT NULL UNIQUE,
 customer_id BIGINT UNSIGNED NOT NULL,
 project_id BIGINT UNSIGNED NULL,
 issue_date DATE NOT NULL,
 valid_until DATE NULL,
 status ENUM('Draft','Sent','Accepted','Rejected','Expired') NOT NULL DEFAULT 'Draft',
 subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
 discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
 tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 notes TEXT NULL,
 terms TEXT NULL,
 created_by BIGINT UNSIGNED NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_quotations_customer_date(customer_id,issue_date),
 INDEX idx_quotations_status(status),
 CONSTRAINT fk_quotation_customer FOREIGN KEY(customer_id) REFERENCES customers(id),
 CONSTRAINT fk_quotation_project FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL,
 CONSTRAINT fk_quotation_creator FOREIGN KEY(created_by) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS quotation_items (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 quotation_id BIGINT UNSIGNED NOT NULL,
 product_id BIGINT UNSIGNED NULL,
 description VARCHAR(255) NOT NULL,
 quantity DECIMAL(10,2) NOT NULL,
 unit VARCHAR(30) NOT NULL DEFAULT 'pcs',
 unit_price DECIMAL(12,2) NOT NULL DEFAULT 0,
 line_total DECIMAL(12,2) NOT NULL DEFAULT 0,
 INDEX idx_quotation_items_quote(quotation_id),
 CONSTRAINT fk_qitem_quote FOREIGN KEY(quotation_id) REFERENCES quotations(id) ON DELETE CASCADE,
 CONSTRAINT fk_qitem_product FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS invoices (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 invoice_code VARCHAR(40) NOT NULL UNIQUE,
 quotation_id BIGINT UNSIGNED NULL,
 customer_id BIGINT UNSIGNED NOT NULL,
 issue_date DATE NOT NULL,
 due_date DATE NULL,
 status ENUM('Unpaid','Partially Paid','Paid','Overdue') NOT NULL DEFAULT 'Unpaid',
 subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
 discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
 tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 notes TEXT NULL,
 terms TEXT NULL,
 created_by BIGINT UNSIGNED NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_invoice_quotation(quotation_id),
 INDEX idx_invoice_customer_date(customer_id,issue_date),
 INDEX idx_invoice_status(status),
 CONSTRAINT fk_invoice_quote FOREIGN KEY(quotation_id) REFERENCES quotations(id) ON DELETE SET NULL,
 CONSTRAINT fk_invoice_customer FOREIGN KEY(customer_id) REFERENCES customers(id),
 CONSTRAINT fk_invoice_creator FOREIGN KEY(created_by) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS invoice_items (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 invoice_id BIGINT UNSIGNED NOT NULL,
 product_id BIGINT UNSIGNED NULL,
 description VARCHAR(255) NOT NULL,
 quantity DECIMAL(10,2) NOT NULL,
 unit VARCHAR(30) NOT NULL DEFAULT 'pcs',
 unit_price DECIMAL(12,2) NOT NULL DEFAULT 0,
 line_total DECIMAL(12,2) NOT NULL DEFAULT 0,
 INDEX idx_invoice_items_invoice(invoice_id),
 CONSTRAINT fk_iitem_invoice FOREIGN KEY(invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
 CONSTRAINT fk_iitem_product FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS invoice_payments (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 invoice_id BIGINT UNSIGNED NOT NULL,
 amount DECIMAL(12,2) NOT NULL,
 payment_date DATE NOT NULL,
 payment_method ENUM('Cash','UPI','Bank Transfer','Card','Cheque','Other') NOT NULL DEFAULT 'UPI',
 reference_number VARCHAR(100) NULL,
 notes VARCHAR(255) NULL,
 received_by BIGINT UNSIGNED NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_invoice_payment_date(invoice_id,payment_date),
 CONSTRAINT fk_payment_invoice FOREIGN KEY(invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
 CONSTRAINT fk_payment_user FOREIGN KEY(received_by) REFERENCES users(id)
) ENGINE=InnoDB;
