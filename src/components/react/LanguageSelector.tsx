import { setLanguage } from '../../stores/languageStore';
import { useLanguage } from '../../i18n/translations';
import { Translate, CaretDown } from '@phosphor-icons/react';
import { useState, useRef, useEffect } from 'react';

export const LanguageSelector = () => {
    const lang = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const toggleOpen = () => setIsOpen(!isOpen);

    useEffect(() => {
        setMounted(true);
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (newLang: 'en' | 'es') => {
        setLanguage(newLang);
        setIsOpen(false);
    };

    // Prevent hydration mismatch by rendering a placeholder or default until mounted
    if (!mounted) {
        return (
            <div className="relative">
                <button className="flex items-center gap-2 p-2 rounded-lg text-muted hover:text-ink hover:bg-sunken transition-colors">
                    <Translate className="w-5 h-5" />
                    <span className="text-sm font-medium uppercase opacity-0">en</span>
                    <CaretDown className="w-3 h-3" />
                </button>
            </div>
        );
    }

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={toggleOpen}
                className="flex items-center gap-2 p-2 rounded-lg text-muted hover:text-ink hover:bg-sunken transition-colors"
                aria-label="Select Language"
            >
                <Translate className="w-5 h-5" />
                <span className="text-sm font-medium uppercase">{lang}</span>
                <CaretDown className="w-3 h-3" />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-surface border border-line rounded-lg shadow-lg z-50 overflow-hidden">
                    <button
                        onClick={() => handleSelect('en')}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-sunken transition-colors ${lang === 'en' ? 'text-primary font-medium' : 'text-ink'
                            }`}
                    >
                        English
                    </button>
                    <button
                        onClick={() => handleSelect('es')}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-sunken transition-colors ${lang === 'es' ? 'text-primary font-medium' : 'text-ink'
                            }`}
                    >
                        Español
                    </button>
                </div>
            )}
        </div>
    );
};
