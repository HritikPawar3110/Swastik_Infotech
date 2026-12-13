USE swastik_infotech;

-- Required by the customer CRM and projects module. Safe to re-run.
CREATE TABLE IF NOT EXISTS customers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_code VARCHAR(40) NOT NULL UNIQUE,
  full_name VARCHAR(160) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(190) NULL,
  location VARCHAR(160) NOT NULL DEFAULT 'Malegaon',
  address TEXT NULL,
  customer_type ENUM('Residential','Commercial') NOT NULL DEFAULT 'Residential',
  notes TEXT NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_customers_phone (phone),
  INDEX idx_customers_name (full_name),
  CONSTRAINT fk_customers_creator FOREIGN KEY (created_by) REFERENCES users(id)
) ENGINE=InnoDB;
