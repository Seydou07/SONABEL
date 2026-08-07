ALTER TABLE localisations ADD COLUMN unite_id INT NULL AFTER service;
ALTER TABLE affectations ADD COLUMN unite_id INT NULL AFTER created_by;
