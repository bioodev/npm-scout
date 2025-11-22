import { useStore } from '@nanostores/react';
import { languageStore, setLanguage } from '../../stores/languageStore';
import { Languages, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export const LanguageSelector = () => {
    const lang = useStore(languageStore);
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
                <button className="flex items-center gap-2 p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <Languages className="w-5 h-5" />
                    <span className="text-sm font-medium uppercase opacity-0">en</span>
                    <ChevronDown className="w-3 h-3" />
                </button>
            </div>
        );
    }

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={toggleOpen}
                className="flex items-center gap-2 p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Select Language"
            >
                <Languages className="w-5 h-5" />
                <span className="text-sm font-medium uppercase">{lang}</span>
                <ChevronDown className="w-3 h-3" />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-lg z-50 overflow-hidden">
                    <button
                        onClick={() => handleSelect('en')}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${lang === 'en' ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-gray-700 dark:text-gray-300'
                            }`}
                    >
                        English
                    </button>
                    <button
                        onClick={() => handleSelect('es')}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${lang === 'es' ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-gray-700 dark:text-gray-300'
                            }`}
                    >
                        Español
                    </button>
                </div>
            )}
        </div>
    );
};
