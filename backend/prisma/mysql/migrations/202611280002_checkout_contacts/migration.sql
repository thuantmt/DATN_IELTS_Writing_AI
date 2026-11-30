ALTER TABLE orders
  ADD COLUMN contactName VARCHAR(191) NULL,
  ADD COLUMN contactEmail VARCHAR(254) NULL;

UPDATE payment_methods SET label = 'Chuyển khoản ngân hàng' WHERE id = 'demo_bank';
UPDATE payment_methods SET label = 'Ví MoMo' WHERE id = 'demo_momo';
UPDATE orders SET reason = 'Thanh toán đã xác nhận'
WHERE paymentMethodId IN ('demo_bank', 'demo_momo') AND reason = 'Thanh toán mô phỏng';
