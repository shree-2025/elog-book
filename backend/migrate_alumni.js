const db = require('./db');
(async () => {
  try {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS alumni (
        id INT AUTO_INCREMENT PRIMARY KEY,
        organization_id INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        batch_year VARCHAR(50) NOT NULL,
        current_position VARCHAR(255),
        achievements TEXT,
        linkedin_url VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
      )
    `;
    await db.query(createTableQuery);
    console.log('Alumni table created successfully');

    // Add some sample data if the table is empty
    const [rows] = await db.query('SELECT COUNT(*) as count FROM alumni');
    if (rows[0].count === 0) {
      const sampleData = [
        [1, 'Dr. Rahul Sharma', 'rahul@example.com', '2018', 'Senior Resident', 'Gold Medalist in Surgery', 'https://linkedin.com'],
        [1, 'Dr. Priya Patel', 'priya@example.com', '2019', 'General Practitioner', 'Published 3 research papers', 'https://linkedin.com'],
        [1, 'Dr. Amit Singh', 'amit@example.com', '2017', 'Specialist', 'Completed Fellowship in UK', 'https://linkedin.com']
      ];
      await db.query('INSERT INTO alumni (organization_id, name, email, batch_year, current_position, achievements, linkedin_url) VALUES ?', [sampleData]);
      console.log('Sample alumni data inserted');
    }
    
    process.exit(0);
  } catch (e) {
    console.error('Error creating alumni table:', e);
    process.exit(1);
  }
})();
