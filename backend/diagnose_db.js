const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

async function checkConnection() {
    console.log('--- DB Connection Diagnostic ---');
    console.log('Host:', process.env.DB_HOST);
    console.log('User:', process.env.DB_USER);
    console.log('Database:', process.env.DB_NAME);
    console.log('Port:', process.env.DB_PORT);
    console.log('-------------------------------');

    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: parseInt(process.env.DB_PORT) || 3306
        });
        console.log('SUCCESS: Connected to the database successfully.');
        await connection.end();
    } catch (error) {
        console.error('ERROR: Failed to connect to the database.');
        console.error('Code:', error.code);
        console.error('Message:', error.message);

        if (error.code === 'ECONNREFUSED') {
            console.log('\nTIP: It looks like the MySQL server is not running or is not reachable on the specified port.');
            console.log('Please make sure MySQL (or XAMPP/WAMP) is started.');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.log('\nTIP: The database "' + process.env.DB_NAME + '" does not exist.');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('\nTIP: Invalid credentials (user or password).');
        }
    }
}

checkConnection();
