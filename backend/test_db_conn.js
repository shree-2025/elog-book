const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

async function testConnections() {
    const configs = [
        { host: 'localhost', user: 'root', password: '', database: 'elogbook' },
        { host: 'localhost', user: 'root', password: '', database: 'elog' },
        { host: 'localhost', user: 'elog', password: 'Ctx@2025', database: 'elog' }
    ];

    for (const config of configs) {
        console.log(`Testing: ${config.user}@${config.host}/${config.database}...`);
        try {
            const connection = await mysql.createConnection(config);
            console.log(`✅ Success!`);
            await connection.end();
        } catch (err) {
            console.error(`❌ Failed: ${err.message}`);
        }
    }
}

testConnections();
