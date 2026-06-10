import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronDown, User, Building, Plus } from 'lucide-react';

export interface SelectOption {
    value: string;
    label: string;
    subLabel?: string;
    icon?: React.ReactNode;
}

interface CustomSelectProps {
    options: SelectOption[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
    searchable?: boolean;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
    options,
    value,
    onChange,
    placeholder = "Select option...",
    className = "",
    disabled = false,
    searchable = true
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
    const dropdownRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Filter options based on search term
    const filteredOptions = options.filter(option => {
        if (!searchable || !searchTerm) return true;
        const searchLower = searchTerm.toLowerCase();
        return (
            option.label.toLowerCase().includes(searchLower) ||
            (option.subLabel && option.subLabel.toLowerCase().includes(searchLower))
        );
    });

    // Get selected option
    const selectedOption = options.find(option => option.value === value);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
                (!menuRef.current || !menuRef.current.contains(event.target as Node))
            ) {
                setIsOpen(false);
                setSearchTerm('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const updatePosition = React.useCallback(() => {
        if (dropdownRef.current) {
            const rect = dropdownRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            
            // Measure actual height of menuRef or estimate it
            let menuHeight = 250;
            if (menuRef.current) {
                const oldWidth = menuRef.current.style.width;
                menuRef.current.style.width = `${rect.width}px`;
                menuHeight = menuRef.current.offsetHeight;
                menuRef.current.style.width = oldWidth;
            } else {
                const estimatedOptionsCount = Math.min(filteredOptions.length, 5);
                const headerHeight = searchable ? 45 : 0;
                menuHeight = headerHeight + (estimatedOptionsCount * 38);
                if (filteredOptions.length > 5) menuHeight += 25; // Scroll indicator
            }

            const openUpward = spaceBelow < menuHeight && rect.top > spaceBelow;

            setDropdownPosition({
                top: openUpward ? rect.top - menuHeight - 4 : rect.bottom + 4,
                left: rect.left,
                width: rect.width
            });
        }
    }, [filteredOptions.length, searchable]);

    useLayoutEffect(() => {
        if (isOpen) {
            updatePosition();
            window.addEventListener('scroll', updatePosition, true);
            window.addEventListener('resize', updatePosition);
            return () => {
                window.removeEventListener('scroll', updatePosition, true);
                window.removeEventListener('resize', updatePosition);
            };
        }
    }, [isOpen, updatePosition, searchTerm]);

    // Focus search input when dropdown opens
    useEffect(() => {
        if (isOpen && searchable && searchInputRef.current) {
            setTimeout(() => searchInputRef.current?.focus(), 100);
        }
    }, [isOpen, searchable]);

    // Handle keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isOpen) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex(prev => 
                    prev < filteredOptions.length - 1 ? prev + 1 : prev
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex(prev => prev > 0 ? prev - 1 : -1);
                break;
            case 'Enter':
                e.preventDefault();
                if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
                    handleSelectOption(filteredOptions[highlightedIndex]);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                setSearchTerm('');
                break;
        }
    };

    const handleSelectOption = (option: SelectOption) => {
        onChange(option.value);
        setIsOpen(false);
        setSearchTerm('');
        setHighlightedIndex(-1);
    };

    const handleToggleDropdown = () => {
        if (!disabled) {
            const nextIsOpen = !isOpen;
            setIsOpen(nextIsOpen);
            if (nextIsOpen) {
                setSearchTerm('');
                setHighlightedIndex(-1);
                
                // Pre-calculate initial position to prevent top-left rendering flashes
                if (dropdownRef.current) {
                    const rect = dropdownRef.current.getBoundingClientRect();
                    const spaceBelow = window.innerHeight - rect.bottom;
                    const estimatedOptionsCount = Math.min(options.length, 5);
                    const headerHeight = searchable ? 45 : 0;
                    let estimatedHeight = headerHeight + (estimatedOptionsCount * 38);
                    if (options.length > 5) estimatedHeight += 25;

                    const openUpward = spaceBelow < estimatedHeight && rect.top > spaceBelow;
                    setDropdownPosition({
                        top: openUpward ? rect.top - estimatedHeight - 4 : rect.bottom + 4,
                        left: rect.left,
                        width: rect.width
                    });
                }
            }
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Trigger Button */}
            <button
                type="button"
                onClick={handleToggleDropdown}
                disabled={disabled}
                className={`w-full bg-white border border-slate-200 rounded-md px-3 py-1.5 text-xs text-left flex items-center justify-between outline-none transition-all ${
                    disabled 
                        ? 'bg-slate-50 text-slate-400 cursor-not-allowed' 
                        : 'hover:border-blue-400 focus:border-blue-500 cursor-pointer'
                } ${className}`}
                onKeyDown={handleKeyDown}
            >
                <span className="truncate">
                    {selectedOption ? (
                        <span className="font-medium text-slate-700">
                            {selectedOption.label} {selectedOption.subLabel && `(${selectedOption.subLabel})`}
                        </span>
                    ) : (
                        <span className="text-slate-500">{placeholder}</span>
                    )}
                </span>
                <ChevronDown 
                    size={14} 
                    className={`text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                    }`} 
                />
            </button>

            {/* Dropdown */}
            {isOpen && createPortal(
                <div 
                    ref={menuRef}
                    className="fixed z-[9999] bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden flex flex-col"
                    style={{ 
                        top: dropdownPosition.top, 
                        left: dropdownPosition.left, 
                        width: dropdownPosition.width 
                    }}
                >
                    {/* Search Input */}
                    {searchable && (
                        <div className="p-2 border-b border-slate-100 flex-shrink-0">
                            <div className="relative">
                                <Search 
                                    size={14} 
                                    className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400" 
                                />
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    placeholder="Search..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-7 pr-2 py-1.5 text-xs border border-slate-200 rounded outline-none focus:border-blue-500 bg-slate-50"
                                    onKeyDown={handleKeyDown}
                                />
                            </div>
                        </div>
                    )}

                    {/* Options List */}
                    <div className="max-h-48 overflow-y-auto flex-grow">
                        {filteredOptions.length === 0 ? (
                            <div className="p-3 text-center text-slate-500 text-xs">
                                No options found
                            </div>
                        ) : (
                            filteredOptions.map((option, index) => (
                                <div
                                    key={option.value}
                                    onClick={() => handleSelectOption(option)}
                                    className={`px-3 py-2 cursor-pointer transition-colors border-b border-slate-50 last:border-b-0 ${
                                        highlightedIndex === index 
                                            ? 'bg-blue-50 text-blue-700' 
                                            : 'hover:bg-slate-50 text-slate-700'
                                    } ${
                                        selectedOption?.value === option.value 
                                            ? 'bg-blue-100 text-blue-800 font-medium' 
                                            : ''
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        {option.icon && <div className="flex-shrink-0">{option.icon}</div>}
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-xs truncate">
                                                {option.label}
                                            </div>
                                            {option.subLabel && (
                                                <div className="text-[10px] text-slate-500 truncate">
                                                    {option.subLabel}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Scroll Indicator */}
                    {filteredOptions.length > 5 && (
                        <div className="px-2 py-1 bg-slate-50 border-t border-slate-100 flex-shrink-0">
                            <div className="text-[10px] text-slate-400 text-center">
                                Scroll for more options
                            </div>
                        </div>
                    )}
                </div>,
                document.body
            )}
        </div>
    );
};
