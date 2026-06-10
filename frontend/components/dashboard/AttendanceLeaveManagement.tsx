import React, { useState } from 'react';
import { User } from '../../types';

interface AttendanceLeaveManagementProps {
    user: User;
}

interface AttendanceRecord {
    month: string;
    cl: number;
    dayOff: number;
    sl: number;
}

interface SectionData {
    [key: string]: AttendanceRecord[];
}

const months = [
    'May', 'June', 'July', 'August', 'September', 'October',
    'November', 'December', 'January', 'February', 'March', 'April'
];

// Days in each month (index matches months array)
const daysInMonth = [31, 30, 31, 31, 30, 31, 30, 31, 31, 28, 31, 30];

const initialRecords: AttendanceRecord[] = months.map(month => ({
    month,
    cl: 0,
    dayOff: 0,
    sl: 0
}));

const AttendanceLeaveManagement: React.FC<AttendanceLeaveManagementProps> = ({ user }) => {
    const [sectionI, setSectionI] = useState<AttendanceRecord[]>(initialRecords);
    const [sectionII, setSectionII] = useState<AttendanceRecord[]>(initialRecords);
    const [sectionIII, setSectionIII] = useState<AttendanceRecord[]>(initialRecords);
    const [sectionIV, setSectionIV] = useState<AttendanceRecord[]>(initialRecords);
    const [sectionV, setSectionV] = useState<AttendanceRecord[]>(initialRecords);
    const [sectionVI, setSectionVI] = useState<AttendanceRecord[]>(initialRecords);
    const [errors, setErrors] = useState<{[key: string]: string}>({});

    const getMaxDaysForMonth = (monthIndex: number): number => {
        return daysInMonth[monthIndex] || 31;
    };

    const validateInput = (monthIndex: number, value: number): boolean => {
        const maxDays = getMaxDaysForMonth(monthIndex);
        return value >= 0 && value <= maxDays;
    };

    const handleInputChange = (
        section: string,
        index: number,
        field: keyof AttendanceRecord,
        value: string,
        setter: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>
    ) => {
        const numValue = value === '' ? 0 : parseInt(value) || 0;
        const maxDays = getMaxDaysForMonth(index);

        // Validate: value should not exceed days in month
        if (numValue > maxDays) {
            setErrors(prev => ({
                ...prev,
                [`${section}-${index}-${field}`]: `Max ${maxDays} days for ${months[index]}`
            }));
            return;
        }

        // Clear error if valid
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[`${section}-${index}-${field}`];
            return newErrors;
        });

        setter(prev => {
            const newRecords = [...prev];
            newRecords[index] = { ...newRecords[index], [field]: numValue };
            return newRecords;
        });
    };

    const renderSection = (
        title: string,
        data: AttendanceRecord[],
        setter: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>
    ) => (
        <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-3 text-center bg-gray-100 py-2">{title}</h3>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-400">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border border-gray-400 px-3 py-2 text-sm font-bold text-gray-800">Month</th>
                            <th className="border border-gray-400 px-2 py-2 text-sm font-bold text-gray-800">CL</th>
                            <th className="border border-gray-400 px-2 py-2 text-sm font-bold text-gray-800">Day<br/>off</th>
                            <th className="border border-gray-400 px-2 py-2 text-sm font-bold text-gray-800">SL</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((record, index) => (
                            <tr key={record.month} className="hover:bg-gray-50">
                                <td className="border border-gray-400 px-3 py-2 text-sm font-medium text-gray-700">{record.month}</td>
                                <td className="border border-gray-400 p-1">
                                    <input
                                        type="number"
                                        min="0"
                                        max={getMaxDaysForMonth(index)}
                                        value={record.cl || ''}
                                        onChange={(e) => handleInputChange(title, index, 'cl', e.target.value, setter)}
                                        className="w-full px-2 py-1 text-sm text-center border-0 focus:ring-1 focus:ring-brand-500 outline-none bg-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    />
                                    {errors[`${title}-${index}-cl`] && (
                                        <div className="text-[10px] text-red-500 mt-0.5">{errors[`${title}-${index}-cl`]}</div>
                                    )}
                                </td>
                                <td className="border border-gray-400 p-1">
                                    <input
                                        type="number"
                                        min="0"
                                        max={getMaxDaysForMonth(index)}
                                        value={record.dayOff || ''}
                                        onChange={(e) => handleInputChange(title, index, 'dayOff', e.target.value, setter)}
                                        className="w-full px-2 py-1 text-sm text-center border-0 focus:ring-1 focus:ring-brand-500 outline-none bg-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    />
                                    {errors[`${title}-${index}-dayOff`] && (
                                        <div className="text-[10px] text-red-500 mt-0.5">{errors[`${title}-${index}-dayOff`]}</div>
                                    )}
                                </td>
                                <td className="border border-gray-400 p-1">
                                    <input
                                        type="number"
                                        min="0"
                                        max={getMaxDaysForMonth(index)}
                                        value={record.sl || ''}
                                        onChange={(e) => handleInputChange(title, index, 'sl', e.target.value, setter)}
                                        className="w-full px-2 py-1 text-sm text-center border-0 focus:ring-1 focus:ring-brand-500 outline-none bg-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    />
                                    {errors[`${title}-${index}-sl`] && (
                                        <div className="text-[10px] text-red-500 mt-0.5">{errors[`${title}-${index}-sl`]}</div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <div className="p-6">
            <div className="max-w-7xl mx-auto">

                {/* Attendance & Leave Record Table */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-8">
                    <h2 className="text-xl font-bold text-gray-900 text-center mb-6 uppercase tracking-wide">
                        Attendance & Leave Record
                    </h2>

                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                        {renderSection('I', sectionI, setSectionI)}
                        {renderSection('II', sectionII, setSectionII)}
                        {renderSection('III', sectionIII, setSectionIII)}
                        {renderSection('IV', sectionIV, setSectionIV)}
                        {renderSection('V', sectionV, setSectionV)}
                        {renderSection('VI', sectionVI, setSectionVI)}
                    </div>

                    {/* Save Button */}
                    <div className="mt-8 flex justify-center">
                        <button
                            className="px-8 py-3 bg-brand-600 text-white font-semibold rounded-lg hover:bg-brand-700 transition-colors shadow-md"
                        >
                            Save Records
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceLeaveManagement;
