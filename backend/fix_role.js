require('dotenv').config();
const mysql = require('mysql2/promise');

async function fix() {
  const db = await mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'elogbook'
  });
  await db.query("ALTER TABLE users MODIFY COLUMN role ENUM('STUDENT','FACULTY','HOD','ADMIN','NON_TEACHING') NOT NULL");
  console.log("Updated users table role enum");
  process.exit(0);
}
fix();
