-- MACSUPPLY BOM DATA INSERTION
-- Insert sample BOM (Bill of Materials) data untuk semua machines
-- Run this SQL in your MySQL database

-- Clear existing BOM data (optional)
-- DELETE FROM bomorc;

-- Insert BOM for RTB machines (Building)
INSERT INTO bomorc (parent, alt, rev, seq, child, qty, item_type, uom, flag) VALUES
('RTB01', 'A', '1', 1, 'MAT001', 25.5, 'RUBBER', 'kg', 'A'),
('RTB01', 'A', '1', 2, 'MAT002', 15.3, 'COMPOUND', 'kg', 'A'),
('RTB01', 'A', '1', 3, 'MAT004', 6.8, 'ADDITIVE', 'kg', 'A'),

('RTB02', 'A', '1', 1, 'MAT001', 30.0, 'RUBBER', 'kg', 'A'),
('RTB02', 'A', '1', 2, 'MAT002', 18.5, 'COMPOUND', 'kg', 'A'),
('RTB02', 'A', '1', 3, 'MAT004', 7.5, 'ADDITIVE', 'kg', 'A'),

('RTB03', 'A', '1', 1, 'MAT001', 28.0, 'RUBBER', 'kg', 'A'),
('RTB03', 'A', '1', 2, 'MAT002', 17.0, 'COMPOUND', 'kg', 'A'),
('RTB03', 'A', '1', 3, 'MAT004', 6.5, 'ADDITIVE', 'kg', 'A'),

-- Insert BOM for RTC machines (Curing)
('RTC01', 'A', '1', 1, 'MAT001', 20.0, 'RUBBER', 'kg', 'A'),
('RTC01', 'A', '1', 2, 'MAT003', 12.0, 'OIL', 'kg', 'A'),
('RTC01', 'A', '1', 3, 'MAT005', 8.5, 'CATALYST', 'kg', 'A'),

('RTC02', 'A', '1', 1, 'MAT001', 20.5, 'RUBBER', 'kg', 'A'),
('RTC02', 'A', '1', 2, 'MAT003', 11.5, 'OIL', 'kg', 'A'),
('RTC02', 'A', '1', 3, 'MAT005', 8.0, 'CATALYST', 'kg', 'A'),

('RTC03', 'A', '1', 1, 'MAT001', 19.5, 'RUBBER', 'kg', 'A'),
('RTC03', 'A', '1', 2, 'MAT003', 11.0, 'OIL', 'kg', 'A'),
('RTC03', 'A', '1', 3, 'MAT005', 7.5, 'CATALYST', 'kg', 'A'),

-- Insert BOM for RTA machines (Material 1)
('RTA01', 'A', '1', 1, 'MAT001', 50.0, 'RAW_MATERIAL', 'kg', 'A'),
('RTA01', 'A', '1', 2, 'MAT006', 25.0, 'FILLER', 'kg', 'A'),

('RTA02', 'A', '1', 1, 'MAT001', 50.0, 'RAW_MATERIAL', 'kg', 'A'),
('RTA02', 'A', '1', 2, 'MAT006', 25.0, 'FILLER', 'kg', 'A'),

('RTA03', 'A', '1', 1, 'MAT001', 50.0, 'RAW_MATERIAL', 'kg', 'A'),
('RTA03', 'A', '1', 2, 'MAT006', 25.0, 'FILLER', 'kg', 'A'),

('RTA04', 'A', '1', 1, 'MAT001', 45.0, 'RAW_MATERIAL', 'kg', 'A'),
('RTA04', 'A', '1', 2, 'MAT006', 22.5, 'FILLER', 'kg', 'A');

-- Verify data inserted
SELECT COUNT(*) as total_bom_records FROM bomorc;
SELECT * FROM bomorc WHERE parent = 'RTB01';
