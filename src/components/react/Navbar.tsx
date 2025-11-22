import { useTranslation } from '../../i18n/translations';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggle } from './ThemeToggle';

export const Navbar = () => {
    const t = useTranslation();

    return (
        <nav className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    <div className="flex items-center">
                        <a href="/" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            PackageScout
                        </a>
                    </div>
                    <nav className="flex items-center gap-6">
                        <a href="/" className="text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium">
                            {t.home}
                        </a>
                        <a href="/explore" className="text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium">
                            {t.explore}
                        </a>
                        <div className="flex items-center gap-2">
                            <LanguageSelector />
                            <ThemeToggle />
                        </div>
                    </nav>
                </div>
            </div>
        </nav>
    );
};
