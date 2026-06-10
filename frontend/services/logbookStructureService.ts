const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5002/api';

export interface LogActivity {
    id: number;
    section_id: number;
    name: string;
    description?: string;
    requires_evidence: boolean;
    max_entries: number;
    display_order: number;
    status: 'ACTIVE' | 'INACTIVE';
    is_fixed: boolean;
    syllabus_items?: string;
    category?: string;
}

export interface LogSection {
    id: number;
    department_id: number;
    name: string;
    display_order: number;
    status: 'ACTIVE' | 'INACTIVE';
    is_fixed: boolean;
    activities: LogActivity[];
}

export const LogbookStructureService = {
    getStructure: async (departmentId: number): Promise<LogSection[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/logbook-structure?departmentId=${departmentId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch structure');

        // Transform backend camelCase to frontend snake_case if necessary
        // The backend GET / currently returns database fields which are snake_case (id, section_id, name, etc.)
        // based on logbookStructureController.js (SELECT * FROM log_sections ...)
        // However, it's safer to ensure the mapping is correct.
        return response.json();
    },

    upsertSection: async (sectionData: any): Promise<LogSection> => {
        const token = localStorage.getItem('token');
        const payload = {
            id: sectionData.id,
            departmentId: sectionData.department_id,
            name: sectionData.name,
            displayOrder: sectionData.display_order,
            status: sectionData.status
        };

        const response = await fetch(`${API_URL}/logbook-structure/sections`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Failed to save section');
        return response.json();
    },

    upsertActivity: async (activityData: any): Promise<LogActivity> => {
        const token = localStorage.getItem('token');
        const payload = {
            id: activityData.id,
            sectionId: activityData.section_id,
            name: activityData.name,
            description: activityData.description,
            requiresEvidence: activityData.requires_evidence,
            maxEntries: activityData.max_entries,
            displayOrder: activityData.display_order,
            status: activityData.status,
            syllabusItems: activityData.syllabus_items,
            category: activityData.category
        };

        const response = await fetch(`${API_URL}/logbook-structure/activities`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Failed to save activity');
        return response.json();
    },

    createSection: async (sectionData: any): Promise<LogSection> => {
        return LogbookStructureService.upsertSection(sectionData);
    },

    createActivity: async (activityData: any): Promise<LogActivity> => {
        return LogbookStructureService.upsertActivity(activityData);
    },

    deleteSection: async (id: number): Promise<void> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/logbook-structure/sections/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to delete section');
    },

    deleteActivity: async (id: number): Promise<void> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/logbook-structure/activities/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to delete activity');
    }
};
