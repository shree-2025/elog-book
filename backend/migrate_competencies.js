const db = require('./db');
(async () => {
  try {
    // Drop existing table if it exists to ensure the requested minimal schema
    await db.query('SET FOREIGN_KEY_CHECKS = 0');
    await db.query('DROP TABLE IF EXISTS competencies');
    await db.query('SET FOREIGN_KEY_CHECKS = 1');

    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS competencies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        department_id INT NOT NULL,
        competency_name TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
      )
    `;
    await db.query(createTableQuery);
    console.log('Competencies table created successfully');
    
    // Check if some sample data exists
    const [rows] = await db.query('SELECT COUNT(*) as count FROM competencies');
    if (rows[0].count === 0) {
      console.log('Adding sample competencies...');
      const [depts] = await db.query('SELECT id FROM departments LIMIT 1');
      if (depts.length > 0) {
          const deptId = depts[0].id;
          await db.query('INSERT INTO competencies (department_id, competency_name) VALUES (?, ?), (?, ?)', 
              [deptId, 'Demonstrate clinical examination skills', deptId, 'Maintain accurate medical records']);
          console.log('Sample competencies added.');
      }
    }

    process.exit(0);
  } catch (e) {
    console.error('Error in competencies migration:', e);
    process.exit(1);
  }
})();
