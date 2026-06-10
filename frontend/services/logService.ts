import { LogEntry, LogStatus, User } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

export const LogService = {
    API_URL,
    getLogs: async (user: User, studentId?: string, mode?: string): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        let url = `${API_URL}/logs`;
        const params = new URLSearchParams();
        if (studentId) params.append('studentId', studentId);
        if (mode) params.append('mode', mode);
        
        const queryString = params.toString();
        if (queryString) url += `?${queryString}`;

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch logs');
        }

        const data = await response.json();
        // Map snake_case backend fields to camelCase frontend fields
        return data.map((log: any) => ({
            ...log,
            caseDescription: log.case_description || log.caseDescription || '',
            logType: log.log_type || log.logType,
            studentId: log.student_id || log.studentId,
            studentName: log.student_name || log.studentName,
            studentEmail: log.student_email || log.studentEmail,
            studentBatch: log.student_batch || log.studentBatch,
            studentDepartment: log.student_department || log.studentDepartment,
            departmentId: log.department_id || log.departmentId,
            subjectId: log.subject_id || log.subjectId,
            subjectName: log.subject_name || log.subjectName,
            competencyId: log.competency_id || log.competencyId,
            competencyName: log.competency_name || log.competencyName,
            competencyCode: log.competency_code || log.competencyCode,
            endDate: log.end_date || log.endDate,
            durationMinutes: log.duration_minutes || log.durationMinutes,
            facultyId: log.faculty_id || log.facultyId,
            facultyName: log.faculty_name || log.facultyName,
            facultyRemarks: log.faculty_remarks || log.facultyRemarks,
            submissionDate: log.submission_date || log.submissionDate,
            approvalDate: log.approval_date || log.approvalDate,
            moderatorId: log.moderator_id || log.moderatorId,
            moderatorName: log.moderator_name || log.moderatorName || log.moderator,
            sectionName: log.section_name || log.sectionName,
            activityName: log.activity_name || log.activityName,
            evidenceUrl: log.evidence_url || log.evidenceUrl,
            tenantId: log.tenant_id || log.tenantId,
            sectionId: log.section_id || log.sectionId,
            activityId: log.activity_id || log.activityId,
            feedback: log.feedback || log.faculty_remarks || log.facultyRemarks,
            startDate: log.start_date || log.startDate,
            
            // Academic Specific Fields
            guestName: log.guest_name || log.guestName,
            guestDetails: log.guest_details || log.guestDetails,
            attendedBy: log.attended_by || log.attendedBy,
            workshopType: log.workshop_type || log.workshopType,
            meetingType: log.meeting_type || log.meetingType,
            presented_attended: log.presented_attended || log.presentedAttended,
            patient_id: log.patient_id || log.patientId,
            certificate_path: log.certificate_path || log.certificatePath,

            // Clinical Specific Fields
            rotationDepartment: log.rotation_department || log.rotationDepartment,
            rotation_department: log.rotation_department || log.rotationDepartment,
            hospitalName: log.hospital_name || log.hospitalName,
            hospital_name: log.hospital_name || log.hospitalName,
            patientName: log.patient_name || log.patientName,
            patient_name: log.patient_name || log.patientName,
            ageGender: log.patient_age_gender || log.ageGender || log.patientAgeGender,
            patient_age_gender: log.patient_age_gender || log.ageGender || log.patientAgeGender,
            procedureInvestigation: log.procedure_investigation || log.procedureInvestigation,
            procedure_investigation: log.procedure_investigation || log.procedureInvestigation,
            clinicalRole: log.role || log.clinicalRole,
            role: log.role || log.clinicalRole,
        }));
    },

    createLog: async (log: FormData | any, user: User): Promise<LogEntry> => {
        const token = localStorage.getItem('token');
        const isFormData = log instanceof FormData;
        const rawTitle = (isFormData ? log.get('title') : log.title)?.toString() || '';
        const rawActivityName = (isFormData ? log.get('activityName') : log.activityName)?.toString() || '';
        const titleLower = `${rawActivityName} ${rawTitle}`.toLowerCase();
        const activityId = isFormData ? log.get('activityId') : log.activityId;
        
        const headers: Record<string, string> = {
            'Authorization': `Bearer ${token}`
        };
        if (!isFormData) {
            headers['Content-Type'] = 'application/json';
        }

        let endpoint = `${API_URL}/logs`;

        if (titleLower.includes('lecture') && !titleLower.includes('guest')) {
            endpoint = `${API_URL}/academic/lecture-attend`;
        } else if (titleLower.includes('guest')) {
            endpoint = `${API_URL}/academic/guest-lecture`;
        } else if (titleLower.includes('teaching activity')) {
            endpoint = `${API_URL}/academic/teaching-activity`;
        } else if (titleLower.includes('cme')) {
            endpoint = `${API_URL}/academic/cme`;
        } else if (titleLower.includes('group discussion')) {
            endpoint = `${API_URL}/academic/group-discussion`;
        } else if (titleLower.includes('seminar')) {
            endpoint = `${API_URL}/academic/seminar`;
        } else if (titleLower.includes('journal club')) {
            endpoint = `${API_URL}/academic/journal-club`;
        } else if (titleLower.includes('case presentation')) {
            endpoint = `${API_URL}/academic/case-presentation`;
        } else if (titleLower.includes('bcbr')) {
            endpoint = `${API_URL}/academic/bcbr`;
        } else if (titleLower.includes('meeting')) {
            endpoint = `${API_URL}/academic/departmental-meeting`;
        } else if (titleLower.includes('rotation posting')) {
            endpoint = `${API_URL}/clinical/rotation`;
        } else if (titleLower.includes('drp')) {
            endpoint = `${API_URL}/clinical/drp`;
        } else if (titleLower.includes('clinical activity')) {
            endpoint = `${API_URL}/clinical/clinical-activity`;
        } else if (titleLower.includes('lab activity')) {
            endpoint = `${API_URL}/clinical/lab-activity`;
        } else if (titleLower.includes('field work')) {
            endpoint = `${API_URL}/clinical/field-work`;
        } else if (titleLower.includes('health camp')) {
            endpoint = `${API_URL}/clinical/health-camp`;
        } else if (titleLower.includes('achievement')) {
            endpoint = `${API_URL}/achievements`;
        } else if (titleLower.includes('formative')) {
            endpoint = `${API_URL}/formative-assessment`;
        } else if (titleLower.includes('terminal')) {
            endpoint = `${API_URL}/formative-assessment/terminal-exam`;
        } else if (titleLower.includes('aetcom')) {
            endpoint = `${API_URL}/academic/aetcom`;
        }

        const response = await fetch(endpoint, {
            method: 'POST',
            headers,
            body: isFormData ? log : JSON.stringify(log)
        });

        if (!response.ok) {
            throw new Error('Failed to create log');
        }

        const data = await response.json();
        return {
            ...log,
            id: data.logId,
            sectionId: log.sectionId || (isFormData ? log.get('sectionId') : log.sectionId),
            activityId: log.activityId || (isFormData ? log.get('activityId') : log.activityId),
            status: LogStatus.DRAFT, // Default or as returned
            submissionDate: new Date().toISOString(),
            studentId: user.id,
            studentName: user.name,
            tenantId: (user as any).organization_id
        } as LogEntry;
    },

    updateLog: async (logId: string, log: FormData | any): Promise<void> => {
        const token = localStorage.getItem('token');
        const isFormData = log instanceof FormData;
        
        const isAcademic = logId.startsWith('L_') || logId.startsWith('GL_') || logId.startsWith('TA_') || logId.startsWith('GD_') || logId.startsWith('CME_') || logId.startsWith('SEM_') || logId.startsWith('JC_') || logId.startsWith('CP_') || logId.startsWith('BCBR_') || logId.startsWith('W_') || logId.startsWith('DM_') || logId.startsWith('AE_');
        const isClinical = logId.startsWith('ROT_') || logId.startsWith('DRP_') || logId.startsWith('CA_') || logId.startsWith('LAB_') || logId.startsWith('FW_') || logId.startsWith('HC_');
        const isAchievement = logId.startsWith('ACH_') || logId.startsWith('CUR_') || logId.startsWith('EXT_');
        
        let endpoint = `${API_URL}/logs/${logId}`;
        if (isAcademic) endpoint = `${API_URL}/academic/${logId}`;
        if (isAchievement) endpoint = `${API_URL}/achievements/${logId}`;
        if (logId.startsWith('TE_')) endpoint = `${API_URL}/formative-assessment/terminal-exam/${logId}`;
        if (logId.startsWith('FA_')) endpoint = `${API_URL}/formative-assessment/${logId}`;
        if (isClinical) {
            if (logId.startsWith('ROT_')) {
                endpoint = `${API_URL}/clinical/rotation/${logId.replace('ROT_', '')}`;
            } else if (logId.startsWith('DRP_')) {
                endpoint = `${API_URL}/clinical/drp/${logId.replace('DRP_', '')}`;
            } else if (logId.startsWith('CA_')) {
                endpoint = `${API_URL}/clinical/clinical-activity/${logId.replace('CA_', '')}`;
            } else if (logId.startsWith('LAB_')) {
                endpoint = `${API_URL}/clinical/lab-activity/${logId.replace('LAB_', '')}`;
            } else if (logId.startsWith('FW_')) {
                endpoint = `${API_URL}/clinical/field-work/${logId.replace('FW_', '')}`;
            } else if (logId.startsWith('HC_')) {
                endpoint = `${API_URL}/clinical/health-camp/${logId.replace('HC_', '')}`;
            }
        }

        const headers: Record<string, string> = {
            'Authorization': `Bearer ${token}`
        };
        if (!isFormData) {
            headers['Content-Type'] = 'application/json';
        }

        const response = await fetch(endpoint, {
            method: 'PUT',
            headers,
            body: isFormData ? log : JSON.stringify(log)
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || 'Failed to update log');
        }
    },

    updateLogStatus: async (logId: string, status: LogStatus, remarks: string): Promise<void> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/logs/${logId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status, remarks })
        });

        if (!response.ok) {
            throw new Error('Failed to update log status');
        }
    },

    bulkUpdateLogStatus: async (ids: string[], status: LogStatus, remarks: string): Promise<any> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/logs/bulk-status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ ids, status, remarks })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || 'Failed to update bulk log status');
        }

        return response.json();
    },

    submitLog: async (logId: string): Promise<void> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/logs/${logId}/submit`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || 'Failed to submit log');
        }
    },

    deleteLog: async (logId: string): Promise<void> => {
        const token = localStorage.getItem('token');
        const isAcademic = logId.startsWith('L_') || logId.startsWith('GL_') || logId.startsWith('TA_') || logId.startsWith('GD_') || logId.startsWith('CME_') || logId.startsWith('SEM_') || logId.startsWith('JC_') || logId.startsWith('CP_') || logId.startsWith('BCBR_') || logId.startsWith('W_') || logId.startsWith('DM_') || logId.startsWith('AE_');
        const isClinical = logId.startsWith('ROT_') || logId.startsWith('DRP_') || logId.startsWith('CA_') || logId.startsWith('LAB_') || logId.startsWith('FW_') || logId.startsWith('HC_');
        const isAchievement = logId.startsWith('ACH_') || logId.startsWith('CUR_') || logId.startsWith('EXT_');
        
        let endpoint = `${API_URL}/logs/${logId}`;
        if (isAcademic) endpoint = `${API_URL}/academic/${logId}`;
        if (isAchievement) endpoint = `${API_URL}/achievements/${logId}`;
        if (logId.startsWith('FA_')) endpoint = `${API_URL}/formative-assessment/${logId}`;
        if (isClinical) {
            if (logId.startsWith('ROT_')) {
                endpoint = `${API_URL}/clinical/rotation/${logId.replace('ROT_', '')}`;
            } else if (logId.startsWith('DRP_')) {
                endpoint = `${API_URL}/clinical/drp/${logId.replace('DRP_', '')}`;
            } else if (logId.startsWith('CA_')) {
                endpoint = `${API_URL}/clinical/clinical-activity/${logId.replace('CA_', '')}`;
            } else if (logId.startsWith('LAB_')) {
                endpoint = `${API_URL}/clinical/lab-activity/${logId.replace('LAB_', '')}`;
            } else if (logId.startsWith('FW_')) {
                endpoint = `${API_URL}/clinical/field-work/${logId.replace('FW_', '')}`;
            } else if (logId.startsWith('HC_')) {
                endpoint = `${API_URL}/clinical/health-camp/${logId.replace('HC_', '')}`;
            }
        }

        const response = await fetch(endpoint, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || 'Failed to delete log');
        }
    },

    async createBcbrLog(data: FormData) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/academic/bcbr`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
                // Content-Type is set automatically by fetch for FormData
            },
            body: data
        });
        if (!response.ok) throw new Error('Failed to create BCBR log');
        return response.json();
    },

    async createCasePresentationLog(data: any) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/academic/case-presentation`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Failed to create case presentation log');
        return response.json();
    },

    async createJournalClubLog(data: any) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/academic/journal-club`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Failed to create journal club log');
        return response.json();
    },

    async createSeminarLog(data: any) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/academic/seminar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Failed to create seminar log');
        return response.json();
    },
    
    async createWorkshopLog(data: FormData) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/academic/workshop`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: data
        });
        if (!response.ok) throw new Error('Failed to create workshop log');
        return response.json();
    },

    async deleteAcademicLog(id: string) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/academic/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) throw new Error('Failed to delete academic log');
        return response.json();
    },

    getAcademicLogs: async (user: User, studentId?: string): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        let url = `${API_URL}/academic/lecture`;
        const params = new URLSearchParams();
        if (studentId) params.append('studentId', studentId);
        
        const queryString = params.toString();
        if (queryString) url += `?${queryString}`;

        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Failed to fetch academic logs');

        const data = await response.json();
        return data.map((log: any) => ({
            ...log,
            logType: log.log_type || 'LOG',
            studentId: log.student_id,
            studentName: log.student_name,
            activityId: log.activity_id,
            sectionId: log.section_id,
            guestName: log.guest_name,
            guestDetails: log.guest_details,
            attendedBy: log.attended_by,
            moderatorName: log.moderator_name,
            workshopType: log.workshop_type,
            meetingType: log.meeting_type,
            moderatorId: log.moderator_id,
            patientId: log.patient_id,
            caseDescription: log.case_description,
            duration: log.duration,
            location: log.location,
            hospital_name: log.hospital_name,
            rotation_department: log.rotation_department,
            patient_name: log.patient_name,
            patient_age_gender: log.patient_age_gender,
            procedure_investigation: log.procedure_investigation,
            role: log.role,
            facultyRemarks: log.faculty_remarks || log.facultyRemarks,
            feedback: log.faculty_remarks || log.facultyRemarks || log.feedback,
            submissionDate: log.submission_date || log.submissionDate,
            approvalDate: log.approval_date || log.approvalDate,
        }));
    },

    getModerators: async (): Promise<any[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/academic/moderators`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch moderators');
        return response.json();
    },

    getRotationLogs: async (): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/clinical/rotation`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch rotation logs');
        const data = await response.json();
        return data.map((log: any) => ({
            ...log,
            id: `ROT_${log.id}`,
            date: log.start_date,
            startDate: log.start_date,
            endDate: log.end_date,
            rotationDepartment: log.rotation_department,
            moderatorName: log.moderator_name,
            moderatorId: log.moderator_id || log.moderatorId,
            logType: 'LOG',
            sectionId: log.section_id,
            activityId: log.activity_id,
            facultyRemarks: log.faculty_remarks
        }));
    },

    getDrpLogs: async (): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/clinical/drp`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch DRP logs');
        const data = await response.json();
        return data.map((log: any) => ({
            ...log,
            id: `DRP_${log.id}`,
            date: log.start_date,
            startDate: log.start_date,
            endDate: log.end_date,
            hospitalName: log.hospital_name,
            evidenceUrl: log.evidence_url,
            logType: 'LOG',
            sectionId: log.section_id,
            activityId: log.activity_id,
            facultyRemarks: log.faculty_remarks
        }));
    },

    getClinicalActivityLogs: async (): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/clinical/clinical-activity`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch clinical activity logs');
        const data = await response.json();
        return data.map((log: any) => ({
            ...log,
            id: `CA_${log.id}`,
            date: log.date,
            patientName: log.patient_name,
            ageGender: log.patient_age_gender,
            procedureInvestigation: log.procedure_investigation,
            clinicalRole: log.role,
            remarks: log.remarks,
            moderatorName: log.moderator_name,
            moderatorId: log.moderator_id,
            logType: 'LOG',
            sectionId: log.section_id,
            activityId: log.activity_id,
            facultyRemarks: log.faculty_remarks
        }));
    },

    getLabActivityLogs: async (): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/clinical/lab-activity`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch lab activity logs');
        const data = await response.json();
        return data.map((log: any) => ({
            ...log,
            id: `LAB_${log.id}`,
            date: log.date,
            topic: log.topic,
            moderatorName: log.moderator_name,
            moderatorId: log.moderator_id,
            logType: 'LOG',
            sectionId: log.section_id,
            activityId: log.activity_id,
            facultyRemarks: log.faculty_remarks
        }));
    },

    getFieldWorkLogs: async (): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/clinical/field-work`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch field work logs');
        const data = await response.json();
        return data.map((log: any) => ({
            ...log,
            id: `FW_${log.id}`,
            date: log.date,
            topic: log.topic,
            caseDescription: log.case_description,
            moderatorName: log.moderator_name,
            moderatorId: log.moderator_id,
            logType: 'LOG',
            sectionId: log.section_id,
            activityId: log.activity_id,
            facultyRemarks: log.faculty_remarks
        }));
    },

    getHealthCampLogs: async (): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/clinical/health-camp`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch health camp logs');
        const data = await response.json();
        return data.map((log: any) => ({
            ...log,
            id: `HC_${log.id}`,
            date: log.date,
            duration: log.duration,
            title: log.title,
            description: log.description,
            caseDescription: log.description, // map to standard LogEntry field for table display
            location: log.location,
            logType: 'LOG',
            sectionId: log.section_id,
            activityId: log.activity_id,
            facultyRemarks: log.faculty_remarks
        }));
    },

    getAchievementLogs: async (): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/achievements`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch achievement logs');
        const data = await response.json();
        return data.map((log: any) => ({
            ...log,
            id: log.source ? `${log.source}_${log.id}` : `CUR_${log.id}`,
            date: log.date,
            forum: log.forum,
            topic: log.topic,
            achievementType: log.type,
            status: log.status,
            facultyRemark: log.faculty_remark,
            logType: 'LOG',
            sectionId: log.section_id,
            activityId: log.activity_id
        }));
    },

    getFormativeLogs: async (): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/formative-assessment`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch formative logs');
        const data = await response.json();
        return data.map((log: any) => ({
            ...log,
            id: `FA_${log.id}`,
            date: log.date,
            topic: log.topic,
            category: log.category,
            score: log.score,
            moderatorName: log.moderator_name,
            logType: 'LOG',
            sectionId: log.section_id,
            activityId: log.activity_id
        }));
    },

    getTerminalExamLogs: async (): Promise<LogEntry[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/formative-assessment/terminal-exam`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch terminal exam logs');
        const data = await response.json();
        return data.map((log: any) => ({
            ...log,
            id: `TE_${log.id}`,
            date: log.date,
            examNumber: log.exam_number,
            filePath: log.file_path,
            logType: 'LOG',
            activityId: log.activity_id
        }));
    }
};
