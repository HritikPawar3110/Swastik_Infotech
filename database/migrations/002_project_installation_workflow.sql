USE swastik_infotech;
CREATE TABLE IF NOT EXISTS project_checklist_items (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,project_id BIGINT UNSIGNED NOT NULL,item_key VARCHAR(60) NOT NULL,title VARCHAR(180) NOT NULL,
 is_completed BOOLEAN NOT NULL DEFAULT FALSE,notes TEXT NULL,completed_by BIGINT UNSIGNED NULL,completed_at DATETIME NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_project_checklist_item(project_id,item_key),
 CONSTRAINT fk_checklist_project FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
 CONSTRAINT fk_checklist_user FOREIGN KEY(completed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS project_materials (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,project_id BIGINT UNSIGNED NOT NULL,product_id BIGINT UNSIGNED NOT NULL,quantity INT UNSIGNED NOT NULL,
 unit_price DECIMAL(12,2) NOT NULL DEFAULT 0,notes VARCHAR(255) NULL,created_by BIGINT UNSIGNED NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_project_materials_project(project_id,created_at),
 CONSTRAINT fk_material_project FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
 CONSTRAINT fk_material_product FOREIGN KEY(product_id) REFERENCES products(id),
 CONSTRAINT fk_material_user FOREIGN KEY(created_by) REFERENCES users(id)
) ENGINE=InnoDB;
