CREATE TABLE IF NOT EXISTS thesis_topics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    main_topic VARCHAR(255) NOT NULL,
    status ENUM('PENDING_FACULTY', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING_FACULTY',
    faculty_remarks TEXT,
    submitted_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (student_id) REFERENCES users(id),
    UNIQUE KEY uq_thesis_topic_student (student_id),
    INDEX idx_thesis_topic_status (status)
);

CREATE TABLE IF NOT EXISTS thesis_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    thesis_topic_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    detail_of_discussion TEXT NOT NULL,
    status ENUM('DRAFT', 'PENDING_FACULTY', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING_FACULTY',
    faculty_remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (thesis_topic_id) REFERENCES thesis_topics(id) ON DELETE CASCADE,
    INDEX idx_thesis_entry_topic (thesis_topic_id),
    INDEX idx_thesis_entry_status (status)
);
