-- Migration: Add category to log_activities and create aetcom_skills_logs

-- 1. Add category column to log_activities
ALTER TABLE log_activities ADD COLUMN category varchar(50) DEFAULT 'GENERIC' AFTER status;

-- 2. Create aetcom_skills_logs table
CREATE TABLE IF NOT EXISTS aetcom_skills_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    log_id INT NOT NULL,
    skill_name VARCHAR(255) NOT NULL,
    grade_student varchar(10),
    grade_doctor varchar(10),
    grade_team varchar(10),
    grade_person varchar(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (log_id) REFERENCES logs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
