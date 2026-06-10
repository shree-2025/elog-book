const db = require('./db');

async function updateDepartmentalMeetingOptions() {
    try {
        console.log('Searching for "Departmental Meeting" activity...');
        
        // Find all activities named "Departmental Meeting"
        const [activities] = await db.query(
            "SELECT id, section_id FROM log_activities WHERE name = 'Departmental Meeting'"
        );

        if (activities.length === 0) {
            console.log('No activities found with name "Departmental Meeting".');
            return;
        }

        console.log(`Found ${activities.length} activities. Updating syllabus_items...`);

        const meetingOptions = [
            { sr: '1', text: 'Mortality Meeting' },
            { sr: '2', text: 'Interdepartmental Meeting' },
            { sr: '3', text: 'Counseling Meeting' },
            { sr: '4', text: 'Others' }
        ];
        const syllabusItems = JSON.stringify(meetingOptions);

        for (const act of activities) {
            await db.query(
                "UPDATE log_activities SET syllabus_items = ? WHERE id = ?",
                [syllabusItems, act.id]
            );
            console.log(`Updated activity ID: ${act.id}`);
        }

        console.log('Successfully updated all "Departmental Meeting" activities with new dropdown options.');

    } catch (err) {
        console.error('Error during update:', err.message);
    } finally {
        process.exit(0);
    }
}

updateDepartmentalMeetingOptions();
