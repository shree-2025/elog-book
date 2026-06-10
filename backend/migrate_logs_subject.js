const db = require('./db');
(async () => {
  try {
    console.log('Starting migration to add linkage columns to logs table...');
    
    const [columns] = await db.query("SHOW COLUMNS FROM logs");
    const columnNames = columns.map(c => c.Field);

    // 1. Add department_id
    if (!columnNames.includes('department_id')) {
      console.log('Adding department_id column...');
      await db.query('ALTER TABLE logs ADD COLUMN department_id INT AFTER student_name');
      await db.query('ALTER TABLE logs ADD CONSTRAINT fk_logs_dept FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL');
    }

    // 2. Add subject_id
    if (!columnNames.includes('subject_id')) {
      console.log('Adding subject_id column...');
      await db.query('ALTER TABLE logs ADD COLUMN subject_id INT AFTER department_id');
      await db.query('ALTER TABLE logs ADD CONSTRAINT fk_logs_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL');
    }

    // 3. Add competency_id
    if (!columnNames.includes('competency_id')) {
      console.log('Adding competency_id column...');
      await db.query('ALTER TABLE logs ADD COLUMN competency_id INT AFTER subject_id');
      await db.query('ALTER TABLE logs ADD CONSTRAINT fk_logs_competency FOREIGN KEY (competency_id) REFERENCES competencies(id) ON DELETE SET NULL');
    }

    console.log('Migration completed successfully.');
    process.exit(0);
  } catch (e) {
    console.error('Migration failed:', e);
    process.exit(1);
  }
})();
