const db = require('./db');
async function check() {
    const [cols] = await db.query('SHOW COLUMNS FROM log_activities');
    require('fs').writeFileSync('log_act_cols.txt', cols.map(c => c.Field).join('\n'));
}
check().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
