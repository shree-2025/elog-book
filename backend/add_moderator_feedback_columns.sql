-- Add moderator and feedback columns to logs table
-- Run this script in your MySQL database to fix the "Unknown column 'moderator'" error

-- Check if columns exist and add them if they don't
ALTER TABLE logs 
ADD COLUMN IF NOT EXISTS moderator TEXT NULL 
AFTER setting;

ALTER TABLE logs 
ADD COLUMN IF NOT EXISTS feedback TEXT NULL 
AFTER moderator;

-- Verify the columns were added
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'logs' 
AND COLUMN_NAME IN ('moderator', 'feedback');
