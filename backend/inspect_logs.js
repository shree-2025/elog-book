const db = require('./db');
(async () => {
  try {
    const [columns] = await db.query("SHOW COLUMNS FROM logs");
    console.log(JSON.stringify(columns, null, 2));
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
