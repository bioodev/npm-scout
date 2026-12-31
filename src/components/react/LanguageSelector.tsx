import { setLanguage } from '../../stores/languageStore';
import { useLanguage, useTranslation } from '../../i18n/translations';
import { Translate, CaretDown } from '@phosphor-icons/react';
import { useState, useRef, useEffect } from 'react';

export const LanguageSelector = () => {
    const lang = useLanguage();
    const t = useTranslation();
    const buttonRef = useRef<HTMLButtonElement>(null);
    const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const OPTIONS: Array<{ code: 'en' | 'es'; label: string }> = [
        { code: 'en', label: 'English' },
        { code: 'es', label: 'Español' }
    ];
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
        buttonRef.current?.focus();
    };

    // Al abrir, el foco pasa a la opción activa.
    useEffect(() => {
        if (isOpen) optionRefs.current[Math.max(0, OPTIONS.findIndex((o) => o.code === lang))]?.focus();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    const handleMenuKeyDown = (e: React.KeyboardEvent) => {
        const i = optionRefs.current.findIndex((el) => el === document.activeElement);
        if (e.key === 'Escape') {
            e.preventDefault();
            setIsOpen(false);
            buttonRef.current?.focus();
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const n = OPTIONS.length;
            optionRefs.current[(i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n]?.focus();
        } else if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault();
            optionRefs.current[e.key === 'Home' ? 0 : OPTIONS.length - 1]?.focus();
        } else if (e.key === 'Tab') {
            setIsOpen(false);
        }
    };

    const handleButtonKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown' && !isOpen) {
            e.preventDefault();
            setIsOpen(true);
        }
    };

    // Prevent hydration mismatch by rendering a placeholder or default until mounted
    if (!mounted) {
        return (
            <div className="relative">
                <button className="flex items-center gap-2 p-2 min-h-11 rounded-lg text-muted hover:text-ink hover:bg-sunken transition-colors">
                    <Translate className="w-5 h-5" aria-hidden="true" />
                    <span className="text-sm font-medium uppercase opacity-0">en</span>
                    <CaretDown className="w-3 h-3" aria-hidden="true" />
                </button>
            </div>
        );
    }

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                ref={buttonRef}
                onClick={toggleOpen}
                onKeyDown={handleButtonKeyDown}
                className="flex items-center gap-2 p-2 min-h-11 rounded-lg text-muted hover:text-ink hover:bg-sunken transition-colors"
                aria-label={`${lang.toUpperCase()}, ${t.language}`}
                aria-haspopup="menu"
                aria-expanded={isOpen}
            >
                <Translate className="w-5 h-5" aria-hidden="true" />
                <span className="text-sm font-medium uppercase">{lang}</span>
                <CaretDown className="w-3 h-3" aria-hidden="true" />
            </button>

            {isOpen && (
                <div
                    role="menu"
                    aria-label={t.language}
                    onKeyDown={handleMenuKeyDown}
                    className="absolute right-0 mt-2 w-32 bg-surface border border-line rounded-lg shadow-lg z-50 overflow-hidden"
                >
                    {OPTIONS.map((o, i) => (
                        <button
                            key={o.code}
                            ref={(el) => { optionRefs.current[i] = el; }}
                            role="menuitemradio"
                            aria-checked={lang === o.code}
                            lang={o.code}
                            onClick={() => handleSelect(o.code)}
                            className={`w-full px-4 py-2.5 text-left text-sm hover:bg-sunken transition-colors ${lang === o.code ? 'text-primary font-medium' : 'text-ink'}`}
                        >
                            {o.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};
