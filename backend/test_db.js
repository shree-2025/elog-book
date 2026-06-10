const db = require('./db');
async function test() {
  try {
    const [orgs] = await db.query('SELECT * FROM organizations LIMIT 1');
    console.log(JSON.stringify(orgs, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
test();
