USE swastik_infotech;

-- Installation checklist: each project gets auditable checklist rows.
CREATE TABLE IF NOT EXISTS project_checklist_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id BIGINT UNSIGNED NOT NULL,
  item_key VARCHAR(80) NOT NULL,
  item_label VARCHAR(180) NOT NULL,
  is_required BOOLEAN NOT NULL DEFAULT TRUE,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_by BIGINT UNSIGNED NULL,
  completed_at DATETIME NULL,
  notes VARCHAR(500) NULL,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_project_checklist_item (project_id, item_key),
  INDEX idx_checklist_project_done (project_id, is_completed),
  CONSTRAINT fk_checklist_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_checklist_user FOREIGN KEY (completed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Actual material consumption per project. Each row is an immutable consumption record.
CREATE TABLE IF NOT EXISTS project_materials (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
  notes VARCHAR(500) NULL,
  recorded_by BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_project_materials_project (project_id, created_at),
  INDEX idx_project_materials_product (product_id),
  CONSTRAINT fk_project_material_project FOREIGN KEY (project_id) REFERENCES projects(id),
  CONSTRAINT fk_project_material_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_project_material_user FOREIGN KEY (recorded_by) REFERENCES users(id),
  CONSTRAINT chk_project_material_quantity CHECK (quantity > 0)
) ENGINE=InnoDB;

-- Store a movement reference so every project consumption can be reconciled.
ALTER TABLE stock_movements
  ADD COLUMN IF NOT EXISTS project_id BIGINT UNSIGNED NULL,
  ADD COLUMN IF NOT EXISTS project_material_id BIGINT UNSIGNED NULL;

CREATE INDEX IF NOT EXISTS idx_stock_project ON stock_movements(project_id);
