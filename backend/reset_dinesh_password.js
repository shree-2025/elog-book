const db = require('./db');
const bcrypt = require('bcrypt');

async function resetPassword() {
    const email = 'dinesh@gmail.com';
    const newPassword = 'password123';
    try {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        const [result] = await db.query(
            'UPDATE users SET password = ?, is_password_changed = TRUE WHERE email = ?',
            [hashedPassword, email]
        );
        if (result.affectedRows > 0) {
            console.log(`Successfully reset password for ${email} to ${newPassword}`);
        } else {
            console.log(`User ${email} not found`);
        }
    } catch (err) {
        console.error('Error resetting password:', err);
    } finally {
        process.exit();
    }
}

resetPassword();
