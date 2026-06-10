import React from 'react';
import { CustomSelect, SelectOption } from './CustomSelect';
import { User, Plus } from 'lucide-react';

interface Moderator {
    id: string;
    user_id: string;
    name: string;
    department_name: string;
    role?: string;
}

interface SearchableModeratorSelectorProps {
    moderators: Moderator[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

export const SearchableModeratorSelector: React.FC<SearchableModeratorSelectorProps> = ({
    moderators,
    value,
    onChange,
    placeholder = "Select Moderator...",
    className = "",
    disabled = false
}) => {
    // Add "Others" option to the list and map to SelectOption structure
    const allOptions = [
        { user_id: 'OTHERS', name: 'Others (Add New)', department_name: 'Custom', role: 'custom' },
        ...moderators
    ];

    const selectOptions: SelectOption[] = allOptions.map(option => ({
        value: option.user_id?.toString() || '',
        label: option.name,
        subLabel: option.user_id?.toString() !== 'OTHERS' ? option.department_name : undefined,
        icon: option.user_id?.toString() === 'OTHERS' ? (
            <Plus size={12} className="text-blue-500 flex-shrink-0" />
        ) : (
            <User size={12} className="text-slate-400 flex-shrink-0" />
        )
    }));

    return (
        <CustomSelect
            options={selectOptions}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={className}
            disabled={disabled}
            searchable={true}
        />
    );
};

