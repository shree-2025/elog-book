const db = require('./db');
(async () => {
  try {
    const [rows] = await db.query('SHOW TABLES');
    console.log(JSON.stringify(rows));
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
