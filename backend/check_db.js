const db = require('./db');
(async () => {
  try {
    const [rows] = await db.query('SHOW TABLES');
    console.log('Tables:', rows);
    const [userCols] = await db.query('SHOW COLUMNS FROM users');
    console.log('Users columns:', userCols);
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
