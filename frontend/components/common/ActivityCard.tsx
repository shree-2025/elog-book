import React from 'react';
import { ChevronRight } from 'lucide-react';

interface ActivityCardProps {
    name: string;
    entryCount: number;
    onClick: () => void;
}

export const getActivityDisplayName = (name: string): string => {
    if (!name) return '';
    const lowerName = name.toLowerCase();
    if (lowerName.includes('extracurricular') || lowerName.includes('extacurricular') || lowerName.includes('extracuricular') || lowerName.includes('extacuricular') || lowerName.includes('extra-curricular')) {
        return 'Extracurricular Achievements';
    }
    if (lowerName.includes('curricular achievements') || lowerName === 'curricular' || lowerName === 'achievements') {
        return 'Curricular Achievements';
    }
    const nameMap: Record<string, string> = {
        'rotation in various departments/fields': 'Rotation Posting',
        'theory lectures attended': 'Lectures Attended',
        'theory lectures': 'Lectures Attended',
        'journal clubs attended': 'Journal Clubs',
        'journal clubs': 'Journal Clubs',
        'guest lectures': 'Guest Lectures',
        'teaching activity': 'Teaching Activity',
        'cme': 'CME',
        'group discussion': 'Group Discussion',
        'seminar': 'Seminar',
        'journal club': 'Journal Club',
        'case presentation': 'Case Presentation',
        'bcbr': 'BCBR'
    };
    return nameMap[lowerName] || name;
};

export const ActivityCard: React.FC<ActivityCardProps> = ({ name, entryCount, onClick }) => {
    return (
        <div
            onClick={onClick}
            className="bg-white p-4 rounded-lg border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group relative flex flex-col justify-center h-44"
        >
            <div className="absolute top-6 right-6">
                <span className={`text-[10px] font-bold px-3 py-1 rounded-md uppercase tracking-wider border ${
                    entryCount > 0 
                        ? 'bg-blue-50 text-blue-600 border-blue-200' 
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                }`}>
                    {entryCount} ENTRIES
                </span>
            </div>

            <div className="pr-12">
                <h3 className="text-xl font-bold text-slate-800 group-hover:text-brand-600 transition-colors leading-tight">
                    {getActivityDisplayName(name)}
                </h3>
            </div>
        </div>
    );
};
