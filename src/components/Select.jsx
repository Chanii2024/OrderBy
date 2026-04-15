import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';

const Select = ({ value, onChange, options, placeholder = "Select...", className = "" }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [coords, setCoords] = useState({ left: 0, top: 0, width: 0 });
    const buttonRef = useRef(null);
    const dropdownRef = useRef(null);

    const selectedOption = options.find(opt => opt.value === value);

    const updatePosition = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setCoords({
                left: rect.left,
                top: rect.bottom + 4,
                width: rect.width
            });
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                buttonRef.current &&
                !buttonRef.current.contains(event.target) &&
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleScroll = () => {
            if (isOpen) setIsOpen(false);
        };

        if (isOpen) {
            updatePosition();
            window.addEventListener('scroll', handleScroll, true);
            window.addEventListener('resize', handleScroll);
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleScroll);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const handleSelect = (selectedValue) => {
        onChange({ target: { value: selectedValue } });
        setIsOpen(false);
    };

    return (
        <div className="relative text-left">
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`input-field w-full flex items-center justify-between text-left cursor-pointer shadow-sm transition-all duration-200 ${isOpen ? 'ring-2 ring-primary/20 border-primary' : ''} ${className}`}
            >
                <span className={`block truncate ${!selectedOption ? 'text-text-muted' : ''}`}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <ChevronDown
                    size={16}
                    className={`ml-2 opacity-60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {isOpen && createPortal(
                <div
                    ref={dropdownRef}
                    style={{
                        position: 'fixed',
                        left: coords.left,
                        top: coords.top,
                        width: coords.width,
                        zIndex: 9999
                    }}
                    className="rounded-xl bg-card-bg shadow-xl border border-primary/10 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100 max-h-60 overflow-y-auto custom-scrollbar backdrop-blur-xl"
                >
                    {options.map((option) => (
                        <button
                            key={option.value}
                            onClick={() => handleSelect(option.value)}
                            className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors
                                ${value === option.value
                                    ? 'bg-primary text-white font-semibold'
                                    : 'text-text-main hover:bg-primary/5 hover:text-primary'
                                }`}
                        >
                            <span className="truncate">{option.label}</span>
                            {value === option.value && <Check size={14} />}
                        </button>
                    ))}
                </div>,
                document.body
            )}
        </div>
    );
};

export default Select;
