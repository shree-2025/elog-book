const db = require('./db');
async function run() {
  try {
    const [columns] = await db.query('DESCRIBE users');
    console.log('Columns in users table:');
    columns.forEach(c => console.log(`- ${c.Field} (${c.Type})`));

    const [memberCols] = await db.query('DESCRIBE department_members');
    console.log('\nColumns in department_members table:');
    memberCols.forEach(c => console.log(`- ${c.Field} (${c.Type})`));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
run();
