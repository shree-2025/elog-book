require('dotenv').config();
const mysql = require('mysql2/promise');

async function check() {
  const db = await mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'elogbook'
  });
  const [rows] = await db.query("SHOW COLUMNS FROM users LIKE 'role'");
  console.log(rows);
  process.exit(0);
}
check();
