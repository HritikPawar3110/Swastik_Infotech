USE swastik_infotech;
CREATE TABLE IF NOT EXISTS technicians (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 technician_code VARCHAR(32) NOT NULL UNIQUE,
 full_name VARCHAR(160) NOT NULL,
 phone VARCHAR(20) NOT NULL UNIQUE,
 email VARCHAR(190) NULL,
 skills VARCHAR(255) NULL,
 status ENUM('Active','Inactive') NOT NULL DEFAULT 'Active',
 notes TEXT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_technicians_name(full_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS projects (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 project_code VARCHAR(32) NOT NULL UNIQUE,
 customer_id BIGINT UNSIGNED NOT NULL,
 title VARCHAR(180) NOT NULL,
 service_type VARCHAR(120) NOT NULL DEFAULT 'CCTV Installation',
 site_address TEXT NULL,
 scheduled_date DATE NULL,
 status ENUM('Planned','Scheduled','In Progress','Completed','On Hold','Cancelled') NOT NULL DEFAULT 'Planned',
 estimated_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 notes TEXT NULL,
 created_by BIGINT UNSIGNED NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_projects_status_date(status, scheduled_date),
 CONSTRAINT fk_projects_customer FOREIGN KEY(customer_id) REFERENCES customers(id),
 CONSTRAINT fk_projects_creator FOREIGN KEY(created_by) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS project_technicians (
 project_id BIGINT UNSIGNED NOT NULL,
 technician_id BIGINT UNSIGNED NOT NULL,
 assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(project_id, technician_id),
 CONSTRAINT fk_pt_project FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
 CONSTRAINT fk_pt_technician FOREIGN KEY(technician_id) REFERENCES technicians(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 product_code VARCHAR(40) NOT NULL UNIQUE,
 product_name VARCHAR(180) NOT NULL,
 category VARCHAR(100) NOT NULL,
 brand VARCHAR(100) NULL,
 unit VARCHAR(30) NOT NULL DEFAULT 'pcs',
 purchase_price DECIMAL(12,2) NOT NULL DEFAULT 0,
 selling_price DECIMAL(12,2) NOT NULL DEFAULT 0,
 quantity INT NOT NULL DEFAULT 0,
 reorder_level INT NOT NULL DEFAULT 0,
 notes TEXT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_products_name(product_name),
 INDEX idx_products_stock(quantity,reorder_level)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS stock_movements (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 product_id BIGINT UNSIGNED NOT NULL,
 movement_type ENUM('Stock In','Stock Out','Adjustment') NOT NULL,
 quantity INT NOT NULL,
 reference_note VARCHAR(255) NULL,
 created_by BIGINT UNSIGNED NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_stock_product_date(product_id,created_at),
 CONSTRAINT fk_stock_product FOREIGN KEY(product_id) REFERENCES products(id),
 CONSTRAINT fk_stock_user FOREIGN KEY(created_by) REFERENCES users(id)
) ENGINE=InnoDB;
