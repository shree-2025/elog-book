const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5002/api';

export interface AetcomSkillGrade {
    skill_name: string;
    student: string;
    doctor: string;
    team: string;
    person: string;
    dept?: string;
    college?: string;
    state?: string;
    national?: string;
    community?: string;
}

export const AetcomSkillsService = {
    getGrades: async (logId: number): Promise<AetcomSkillGrade[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/aetcom-skills/${logId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch grades');
        const data = await response.json();
        // Transform backend snake_case to simple names if needed
        return data.map((row: any) => ({
            skill_name: row.skill_name,
            student: row.grade_student,
            doctor: row.grade_doctor,
            team: row.grade_team,
            person: row.grade_person,
            dept: row.grade_dept,
            college: row.grade_college,
            state: row.grade_state,
            national: row.grade_national,
            community: row.grade_community
        }));
    },

    getStudentGrades: async (studentId: string): Promise<Record<number, AetcomSkillGrade[]>> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/aetcom-skills/student/${studentId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch student grades');
        const data = await response.json();

        const grouped: Record<number, AetcomSkillGrade[]> = {};
        data.forEach((row: any) => {
            if (!grouped[row.log_id]) grouped[row.log_id] = [];
            grouped[row.log_id].push({
                skill_name: row.skill_name,
                student: row.grade_student,
                doctor: row.grade_doctor,
                team: row.grade_team,
                person: row.grade_person,
                dept: row.grade_dept,
                college: row.grade_college,
                state: row.grade_state,
                national: row.grade_national,
                community: row.grade_community
            });
        });
        return grouped;
    },

    saveGrades: async (logId: number, skills: AetcomSkillGrade[], term?: string): Promise<void> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/aetcom-skills`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ logId, skills, term })
        });
        if (!response.ok) throw new Error('Failed to save grades');
    }
};
