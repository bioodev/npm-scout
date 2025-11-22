import { useState, useEffect } from 'react';
import { useTranslation } from '../../i18n/translations';

export const Footer = () => {
    const [mounted, setMounted] = useState(false);
    const t = useTranslation();

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <footer className="border-t border-slate-200 dark:border-slate-800 py-8 mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                        {/* Render placeholder during SSR */}
                        Built with Astro, Hono, and Turso.
                    </p>
                </div>
            </footer>
        );
    }

    return (
        <footer className="border-t border-slate-200 dark:border-slate-800 py-8 mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                    {t.builtWith} <strong>Astro, Hono {t.and} Turso</strong>. {t.developedBy}{' '}
                    <a
                        href="https://github.com/bioodev"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                    >
                        Bioodev
                    </a>.
                </p>
            </div>
        </footer>
    );
};
