import { useState, useEffect } from 'react';
import { Moon, Sun } from '@phosphor-icons/react';
import { useTranslation } from '../../i18n/translations';

export function ThemeToggle() {
    const t = useTranslation();
    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        // Check initial theme
        if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            setTheme('dark');
            document.documentElement.classList.add('dark');
        } else {
            setTheme('light');
            document.documentElement.classList.remove('dark');
        }
    }, []);

    const toggleTheme = () => {
        if (theme === 'light') {
            setTheme('dark');
            localStorage.theme = 'dark';
            document.documentElement.classList.add('dark');
        } else {
            setTheme('light');
            localStorage.theme = 'light';
            document.documentElement.classList.remove('dark');
        }
    };

    if (!mounted) {
        return <div className="w-11 h-11" />; // Placeholder to prevent hydration mismatch
    }

    return (
        <button
            onClick={toggleTheme}
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-sunken hover:bg-sunken transition-colors"
            aria-label={t.toggleTheme}
        >
            {theme === 'light' ? (
                <Moon className="w-5 h-5 text-muted" aria-hidden="true" />
            ) : (
                <Sun className="w-5 h-5 text-muted" aria-hidden="true" />
            )}
        </button>
    );
}
