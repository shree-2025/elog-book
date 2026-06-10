const db = require('./db');
(async () => {
  try {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS subjects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        department_id INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        code VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
      )
    `;
    await db.query(createTableQuery);
    console.log('Subjects table created successfully');
    
    // Check if some sample data exists
    const [rows] = await db.query('SELECT COUNT(*) as count FROM subjects');
    if (rows[0].count === 0) {
      console.log('Adding sample subjects for existing departments...');
      const [depts] = await db.query('SELECT id, name FROM departments LIMIT 5');
      if (depts.length > 0) {
          for (const dept of depts) {
              await db.query('INSERT INTO subjects (department_id, name, code) VALUES (?, ?, ?)', 
                  [dept.id, `Advanced ${dept.name}`, `${dept.name.substring(0,3).toUpperCase()}101`]);
          }
          console.log('Sample subjects added.');
      }
    }

    process.exit(0);
  } catch (e) {
    console.error('Error creating subjects table:', e);
    process.exit(1);
  }
})();
