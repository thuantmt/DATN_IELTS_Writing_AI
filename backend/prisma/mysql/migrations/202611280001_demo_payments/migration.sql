CREATE TABLE payment_methods (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  label VARCHAR(191) NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

INSERT INTO payment_methods (id, label) VALUES
  ('demo_bank', 'Chuyển khoản ngân hàng (mô phỏng)'),
  ('demo_momo', 'Ví MoMo (mô phỏng)');

ALTER TABLE products ADD COLUMN priceVnd INTEGER NULL;
UPDATE products SET priceVnd = CASE kind WHEN 'course' THEN 499000 WHEN 'single' THEN 50000 END;
ALTER TABLE products MODIFY priceVnd INTEGER NOT NULL;

ALTER TABLE orders
  ADD COLUMN amountVnd INTEGER NULL,
  ADD COLUMN paymentMethodId VARCHAR(191) NULL,
  ADD CONSTRAINT orders_paymentMethodId_fkey FOREIGN KEY (paymentMethodId)
    REFERENCES payment_methods(id) ON DELETE RESTRICT ON UPDATE CASCADE;
