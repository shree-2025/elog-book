const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'd:/tejas/elog book/elog bookst/elog book/backend/.env' });

const AETCOM_FIXED_SKILLS = [
    { sr: 'A', text: 'Attitudes' },
    { sr: '1', text: 'Interest, Motivation, Initiative' },
    { sr: '2', text: 'Helpfulness, Respect for others' },
    { sr: '3', text: 'Punctuality, Responsibility' },
    { sr: '4', text: 'Ability to take Advice & Criticism' },
    { sr: 'B', text: 'Ethics & Values' },
    { sr: '1', text: 'Trustworthiness' },
    { sr: '2', text: 'Confidentiality, Taking Consent' },
    { sr: 'C', text: 'Responsiveness' },
    { sr: '1', text: 'Proactiveness, Preparedness' },
    { sr: '2', text: 'Prioritizing, Appropriateness' },
    { sr: '3', text: 'Response to Error' },
    { sr: 'D', text: 'Communication' },
    { sr: '1', text: 'Doctor-Patient' },
    { sr: '2', text: 'Doctor-Caregiver' },
    { sr: '3', text: 'Intradepartmental' },
    { sr: '4', text: 'Interdepartmental' },
    { sr: 'E', text: 'Emotion skills' },
    { sr: '1', text: 'Emotion Regulation' },
    { sr: '2', text: 'Asking for help' },
    { sr: '3', text: 'Active listening, Empathy' },
    { sr: 'F', text: 'Cognitive skills' },
    { sr: '1', text: 'Critical Thinking' },
    { sr: '2', text: 'Creative Thinking' },
    { sr: '3', text: 'Problem Solving' },
    { sr: '4', text: 'Decision making' }
];

async function fix() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT
    });

    try {
        console.log('Updating AETCOM activities...');
        const syllabusItemsJson = JSON.stringify(AETCOM_FIXED_SKILLS);

        // Update activities that contain "Appraisal" or "AETCOM" in their name
        // Set category to APPRAISAL and set syllabus_items
        const [result] = await connection.execute(
            `UPDATE log_activities 
             SET category = 'APPRAISAL', 
                 syllabus_items = ? 
             WHERE name LIKE '%Appraisal%' OR name LIKE '%AETCOM%' OR name LIKE '%Skills%'`,
            [syllabusItemsJson]
        );

        console.log(`Success: Updated ${result.affectedRows} activities.`);
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

fix();
