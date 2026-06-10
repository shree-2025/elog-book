const db = require('./db');

async function updateDb() {
  try {
    console.log('Connecting to database...');
    // check if column already exists to prevent duplicate column error
    const [columns] = await db.query(`SHOW COLUMNS FROM organizations LIKE 'logbook_logo_url'`);
    if (columns.length > 0) {
      console.log('logbook_logo_url already exists.');
    } else {
      await db.query("ALTER TABLE organizations ADD COLUMN logbook_logo_url VARCHAR(255);");
      console.log('Successfully added logbook_logo_url to organizations table.');
    }
  } catch (error) {
    console.error('Database update failed:', error);
  } finally {
    process.exit(0);
  }
}

updateDb();
