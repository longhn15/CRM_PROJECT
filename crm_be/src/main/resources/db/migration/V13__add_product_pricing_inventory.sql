ALTER TABLE products
    ADD COLUMN selling_price DECIMAL(19,2) NOT NULL DEFAULT 0 AFTER description,
    ADD COLUMN cost_price DECIMAL(19,2) NOT NULL DEFAULT 0 AFTER selling_price,
    ADD COLUMN stock_quantity INT NOT NULL DEFAULT 0 AFTER cost_price;