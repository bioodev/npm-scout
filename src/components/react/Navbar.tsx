import { useTranslation } from '../../i18n/translations';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggle } from './ThemeToggle';
import { BrandLink } from './Logo';

export const Navbar = () => {
    const t = useTranslation();

    return (
        <header className="border-b border-line bg-paper/85 backdrop-blur-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between gap-3 h-16 items-center">
                    <div className="flex items-center shrink-0">
                        <BrandLink />
                    </div>
                    <nav className="flex items-center gap-3 sm:gap-6">
                        <a href="/" className="hidden sm:inline text-ink hover:text-primary transition-colors font-medium">
                            {t.home}
                        </a>
                        <a href="/explore" className="text-ink hover:text-primary transition-colors font-medium">
                            {t.explore}
                        </a>
                        <div className="flex items-center gap-2">
                            <LanguageSelector />
                            <ThemeToggle />
                        </div>
                    </nav>
                </div>
            </div>
        </header>
    );
};
