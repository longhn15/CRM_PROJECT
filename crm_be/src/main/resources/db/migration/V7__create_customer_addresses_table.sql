-- Create customer_addresses table
CREATE TABLE IF NOT EXISTS customer_addresses (
    id VARCHAR(36) PRIMARY KEY NOT NULL UNIQUE,
    customer_id VARCHAR(36) NOT NULL,
    recipient_name VARCHAR(255),
    phone VARCHAR(20),
    address_line VARCHAR(500),
    ward VARCHAR(100),
    district VARCHAR(100),
    province VARCHAR(100),
    is_default BOOLEAN DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36),
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(36),

    INDEX idx_customer_address_customer (customer_id),
    CONSTRAINT fk_customer_address_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
