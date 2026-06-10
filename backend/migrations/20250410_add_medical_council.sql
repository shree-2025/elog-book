-- Add medical_council_name column to students table
ALTER TABLE students ADD COLUMN medical_council_name VARCHAR(255) NULL AFTER medical_registration_no;
