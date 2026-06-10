import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
    children: React.ReactNode;
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    showCloseButton?: boolean;
    maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({ 
    children, 
    isOpen, 
    onClose, 
    title, 
    showCloseButton = true,
    maxWidth = 'max-w-md'
}) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
                onClick={onClose}
            ></div>
            
            {/* Modal Card */}
            <div className={`relative z-[10000] w-full ${maxWidth} bg-white rounded-2xl shadow-2xl transform transition-all animate-scale-in overflow-hidden border border-surface-200`}>
                {/* Header */}
                {(title || showCloseButton) && (
                    <div className="flex items-center justify-between px-6 py-4 border-b border-surface-100 bg-surface-50/30">
                        {title && (
                            <h3 className="text-lg font-bold text-gray-900">
                                {title}
                            </h3>
                        )}
                        {showCloseButton && (
                            <button
                                onClick={onClose}
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                            >
                                <X size={20} />
                            </button>
                        )}
                    </div>
                )}
                
                {/* Content */}
                <div className="p-6 max-h-[85vh] overflow-y-auto custom-scrollbar">
                    {children}
                </div>
            </div>
        </div>,
        document.body
    );
};
