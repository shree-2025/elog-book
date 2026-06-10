const db = require('../db');

// Background cleanup worker running every hour to delete notifications older than 72 hours
const cleanupNotifications = async () => {
    try {
        const [result] = await db.query(
            'DELETE FROM notifications WHERE created_at < NOW() - INTERVAL 72 HOUR'
        );
        if (result.affectedRows > 0) {
            console.log(`[Notification Cleanup]: Deleted ${result.affectedRows} expired notifications (older than 72h)`);
        }
    } catch (error) {
        console.error('[Notification Cleanup Error]:', error);
    }
};

// Run cleanup immediately on boot, then periodically every 1 hour
cleanupNotifications();
setInterval(cleanupNotifications, 1000 * 60 * 60);

exports.getNotifications = async (req, res) => {
    const userId = req.user.id;
    try {
        // Fetch notifications for the user from the last 72 hours (3 days)
        const [rows] = await db.query(
            `SELECT * FROM notifications 
             WHERE user_id = ? AND created_at > NOW() - INTERVAL 72 HOUR 
             ORDER BY created_at DESC`,
            [userId]
        );
        const notifications = rows.map(r => ({
            id: r.id,
            type: r.type,
            message: r.message || r.body || '',
            isRead: !!r.is_read,
            timestamp: r.created_at
        }));
        res.json(notifications);
    } catch (error) {
        console.error('[GetNotifications Error]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.markAsRead = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    try {
        await db.query(
            'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
            [id, userId]
        );
        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error('[MarkAsRead Error]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createNotification = async (userId, type, message, organizationId = 1, extra = {}) => {
    try {
        const [cols] = await db.query('SHOW COLUMNS FROM notifications');
        const colNames = cols.map(c => c.Field);
        
        const hasMessage = colNames.includes('message');
        const colName = hasMessage ? 'message' : 'body';

        const insertFields = ['user_id', 'type', colName, 'organization_id'];
        const insertValues = [userId, type, message, organizationId];

        if (colNames.includes('recipient_role')) {
            let recipientRole = extra.recipient_role;
            if (!recipientRole) {
                const [userRows] = await db.query('SELECT role FROM users WHERE id = ?', [userId]);
                if (userRows.length) {
                    recipientRole = userRows[0].role;
                }
            }
            if (recipientRole) {
                insertFields.push('recipient_role');
                insertValues.push(recipientRole);
            }
        }

        if (colNames.includes('title')) {
            insertFields.push('title');
            insertValues.push(extra.title || 'Notification');
        }

        if (colNames.includes('category') && extra.category) {
            insertFields.push('category');
            insertValues.push(extra.category);
        } else if (colNames.includes('category')) {
            insertFields.push('category');
            insertValues.push('SYSTEM');
        }

        if (colNames.includes('reference_type') && extra.reference_type) {
            insertFields.push('reference_type');
            insertValues.push(extra.reference_type);
        }

        if (colNames.includes('reference_id') && extra.reference_id) {
            insertFields.push('reference_id');
            insertValues.push(extra.reference_id);
        }

        const placeholders = insertFields.map(() => '?').join(', ');
        await db.query(
            `INSERT INTO notifications (${insertFields.join(', ')}) VALUES (${placeholders})`,
            insertValues
        );
        return true;
    } catch (error) {
        console.error('[CreateNotification Error]:', error);
        return false;
    }
};

// Helper: Get Student and Department Info
exports.getStudentAndDeptInfo = async (studentId) => {
    try {
        const [rows] = await db.query(`
            SELECT u.name as student_name, s.department_id, s.faculty_id as guide_id, d.name as department_name, d.hod_id
            FROM students s
            JOIN users u ON s.user_id = u.id
            JOIN departments d ON s.department_id = d.id
            WHERE s.user_id = ?
        `, [studentId]);
        return rows[0] || null;
    } catch (error) {
        console.error('[GetStudentAndDeptInfo Error]:', error);
        return null;
    }
};

// Helper: Get Log details dynamically from any table
exports.getLogDetails = async (logId) => {
    try {
        const getTableNameById = (id) => {
            if (id.startsWith('L_')) return 'lecture_attend_logs';
            if (id.startsWith('GL_')) return 'guest_lecture_logs';
            if (id.startsWith('TA_')) return 'teaching_activity_logs';
            if (id.startsWith('GD_')) return 'group_discussion_logs';
            if (id.startsWith('CME_')) return 'cme_logs';
            if (id.startsWith('SEM_')) return 'seminar_logs';
            if (id.startsWith('JC_')) return 'journal_club_logs';
            if (id.startsWith('CP_')) return 'case_presentation_logs';
            if (id.startsWith('BCBR_')) return 'bcbr_logs';
            if (id.startsWith('W_')) return 'workshop_logs';
            if (id.startsWith('DM_')) return 'departmental_meeting_logs';
            if (id.startsWith('CA_')) return 'clinical_activity_logs';
            if (id.startsWith('LAB_')) return 'lab_activity_logs';
            if (id.startsWith('FW_')) return 'field_work_logs';
            if (id.startsWith('HC_')) return 'health_camp_logs';
            if (id.startsWith('ROT_')) return 'rotation_posting_logs';
            if (id.startsWith('DRP_')) return 'drp_logs';
            if (id.startsWith('CUR_')) return 'curricular_achievements';
            if (id.startsWith('EXT_')) return 'extracurricular_achievements';
            if (id.startsWith('TH_')) return 'thesis_entries';
            if (id.startsWith('TT_')) return 'thesis_topics';
            if (id.startsWith('FA_')) return 'formative_assessment_logs';
            if (id.startsWith('TE_')) return 'terminal_exam_logs';
            if (id.startsWith('AE_')) return 'aetcom_logs';
            return 'logs';
        };

        const getActualId = (id) => {
            if (id.startsWith('TH_')) return id.replace('TH_', '');
            if (id.startsWith('TT_')) return id.replace('TT_', '');
            if (id.includes('_')) return id.split('_')[1];
            return id;
        };

        const table = getTableNameById(logId);
        const actualId = getActualId(logId);
        
        let topicField = 'topic';
        if (table === 'case_presentation_logs') topicField = 'diagnosis';
        else if (table === 'health_camp_logs') topicField = 'title';
        else if (table === 'rotation_posting_logs') topicField = 'rotation_department';
        else if (table === 'drp_logs') topicField = 'hospital_name';
        else if (table === 'terminal_exam_logs') topicField = 'exam_number';
        else if (table === 'clinical_activity_logs') topicField = 'patient_name';
        else if (table === 'thesis_topics') topicField = 'main_topic';
        
        let query;
        if (table === 'thesis_entries') {
            query = `
                SELECT te.student_id, tt.main_topic as topic, NULL as activity_id, NULL as moderator_id
                FROM thesis_entries te
                JOIN thesis_topics tt ON te.thesis_topic_id = tt.id
                WHERE te.id = ?
            `;
        } else if (table === 'thesis_topics') {
            query = `
                SELECT student_id, main_topic as topic, NULL as activity_id, NULL as moderator_id
                FROM thesis_topics
                WHERE id = ?
            `;
        } else {
            const hasModerator = [
                'clinical_activity_logs', 'lab_activity_logs', 'field_work_logs', 
                'rotation_posting_logs', 'departmental_meeting_logs', 
                'formative_assessment_logs', 'seminar_logs', 'journal_club_logs', 
                'case_presentation_logs', 'group_discussion_logs', 'aetcom_logs'
            ].includes(table);
            
            query = `
                SELECT student_id, ${topicField} as topic, activity_id${hasModerator ? ', moderator_id' : ''}
                FROM ${table}
                WHERE id = ?
            `;
        }
        
        const [rows] = await db.query(query, [actualId]);
        if (rows.length) {
            let activityName = 'Log Entry';
            if (table === 'thesis_topics') {
                activityName = 'Thesis Topic';
            } else if (table === 'thesis_entries') {
                activityName = 'Thesis Entry';
            } else if (rows[0].activity_id) {
                const [actRows] = await db.query('SELECT name FROM log_activities WHERE id = ?', [rows[0].activity_id]);
                if (actRows.length) {
                    activityName = actRows[0].name;
                }
            }
            return {
                studentId: rows[0].student_id,
                topic: rows[0].topic,
                activityName,
                moderatorId: rows[0].moderator_id || null
            };
        }
        return null;
    } catch (error) {
        console.error('[GetLogDetails Error]:', error);
        return null;
    }
};

// Dispatch Log Submission Notification
exports.notifyLogSubmission = async (studentId, logId, isResubmission = false) => {
    try {
        const studentInfo = await exports.getStudentAndDeptInfo(studentId);
        if (!studentInfo) return;

        const logDetails = await exports.getLogDetails(logId);
        if (!logDetails) return;

        const { student_name, guide_id, hod_id } = studentInfo;
        const { topic, activityName, moderatorId } = logDetails;

        const actionText = isResubmission ? 'resubmitted' : 'submitted';
        const titleText = isResubmission ? 'Log Resubmission' : 'New Log Submission';
        const message = `Student ${student_name} ${actionText} a log "${activityName} - ${topic}" for review.`;

        // 1. Notify Faculty (Moderator if assigned, else Mentor/Guide)
        const recipientId = moderatorId || guide_id;
        if (recipientId) {
            await exports.createNotification(recipientId, 'INFO', message, 1, {
                title: titleText,
                category: 'LOG',
                reference_type: 'LOG',
                reference_id: logId.includes('_') ? parseInt(logId.split('_')[1]) : parseInt(logId)
            });
        }

        // 2. Notify HOD (Department gets all notifications from/about faculty review actions)
        if (hod_id && hod_id !== recipientId) {
            await exports.createNotification(hod_id, 'INFO', `[Dept Copy] ${message}`, 1, {
                title: `Department: ${titleText}`,
                category: 'LOG',
                reference_type: 'LOG',
                reference_id: logId.includes('_') ? parseInt(logId.split('_')[1]) : parseInt(logId)
            });
        }
    } catch (error) {
        console.error('[NotifyLogSubmission Error]:', error);
    }
};

// Dispatch Log Status Update (Approve / Reject) Notification
exports.notifyLogStatusUpdate = async (logId, newStatus, remarks = '') => {
    try {
        const logDetails = await exports.getLogDetails(logId);
        if (!logDetails) return;

        const { studentId, topic, activityName } = logDetails;
        const studentInfo = await exports.getStudentAndDeptInfo(studentId);
        if (!studentInfo) return;

        const { student_name, hod_id } = studentInfo;

        const statusLabel = newStatus.toLowerCase();
        const type = newStatus === 'APPROVED' ? 'SUCCESS' : 'ALERT';
        const remarksText = remarks ? ` Remarks: ${remarks}` : '';
        const message = `Your log "${activityName} - ${topic}" has been ${statusLabel} by faculty.${remarksText}`;

        // 1. Notify Student
        await exports.createNotification(studentId, type, message, 1, {
            title: `Log ${newStatus}`,
            category: 'LOG',
            reference_type: 'LOG',
            reference_id: logId.includes('_') ? parseInt(logId.split('_')[1]) : parseInt(logId)
        });

        // 2. Notify HOD (Department gets copy)
        if (hod_id) {
            await exports.createNotification(hod_id, 'INFO', `Log "${activityName} - ${topic}" for student ${student_name} was ${statusLabel} by faculty.`, 1, {
                title: `Department: Log ${newStatus}`,
                category: 'LOG',
                reference_type: 'LOG',
                reference_id: logId.includes('_') ? parseInt(logId.split('_')[1]) : parseInt(logId)
            });
        }
    } catch (error) {
        console.error('[NotifyLogStatusUpdate Error]:', error);
    }
};

// Dispatch Moderator Assignment Notification
exports.notifyModeratorAssignment = async (studentId, moderatorId, logTitle = 'Log Entry') => {
    try {
        const studentInfo = await exports.getStudentAndDeptInfo(studentId);
        if (!studentInfo) return;

        const { student_name, hod_id } = studentInfo;

        const [modRows] = await db.query('SELECT name FROM users WHERE id = ?', [moderatorId]);
        if (!modRows.length) return;
        const moderatorName = modRows[0].name;

        const messageForMod = `You have been assigned as a moderator for student ${student_name}'s log "${logTitle}".`;
        const messageForDept = `Student ${student_name} assigned ${moderatorName} as a moderator for log "${logTitle}".`;

        // 1. Notify Moderator (who is Faculty)
        await exports.createNotification(moderatorId, 'INFO', messageForMod, 1, {
            title: 'Moderator Assignment',
            category: 'LOG'
        });

        // 2. Notify HOD (Department)
        if (hod_id) {
            await exports.createNotification(hod_id, 'INFO', messageForDept, 1, {
                title: 'Department: Moderator Assigned',
                category: 'LOG'
            });
        }
    } catch (error) {
        console.error('[NotifyModeratorAssignment Error]:', error);
    }
};
