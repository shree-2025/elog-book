-- Add student_id column to users table
ALTER TABLE users ADD COLUMN student_id VARCHAR(50) NULL AFTER email;

-- Add index for student_id for faster queries
CREATE INDEX idx_users_student_id ON users(student_id);

-- Add unique constraint for student_id to ensure no duplicates (only for students)
ALTER TABLE users ADD CONSTRAINT unique_student_id UNIQUE (student_id);
