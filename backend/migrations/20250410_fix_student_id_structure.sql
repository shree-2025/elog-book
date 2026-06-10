-- Add student_id column to students table
ALTER TABLE students ADD COLUMN student_id VARCHAR(50) NULL AFTER enrollment_number;

-- Add index for student_id in students table
CREATE INDEX idx_students_student_id ON students(student_id);

-- Add unique constraint for student_id in students table
ALTER TABLE students ADD CONSTRAINT unique_students_student_id UNIQUE (student_id);

-- Remove student_id from users table (since it should be in students table)
ALTER TABLE users DROP INDEX idx_users_student_id;
ALTER TABLE users DROP FOREIGN KEY unique_student_id;
ALTER TABLE users DROP COLUMN student_id;
