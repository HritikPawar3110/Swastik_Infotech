USE swastik_infotech;
CREATE TABLE IF NOT EXISTS chatbot_enquiries (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  service_required VARCHAR(160) NOT NULL,
  location VARCHAR(160) NOT NULL DEFAULT 'Malegaon',
  notes TEXT NULL,
  source VARCHAR(60) NOT NULL DEFAULT 'Website chatbot',
  status ENUM('New','Contacted','Closed') NOT NULL DEFAULT 'New',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_chatbot_enquiries_phone (phone),
  INDEX idx_chatbot_enquiries_status_date (status, created_at)
) ENGINE=InnoDB;
