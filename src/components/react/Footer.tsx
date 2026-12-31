import { useTranslation } from '../../i18n/translations';
import { Logo, Wordmark } from './Logo';

export const Footer = () => {
    const t = useTranslation();

    return (
        <footer className="border-t border-line py-5 shrink-0 bg-paper/70 backdrop-blur-sm relative z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-center gap-2 mb-2 text-primary">
                    <Logo className="w-5 h-5" />
                    <Wordmark className="text-sm" />
                </div>
                <p className="text-center text-sm text-muted">
                    {t.builtWith} <strong>Astro {t.and} React</strong>. {t.developedBy}{' '}
                    <a
                        href="https://github.com/bioodev"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-primary hover:text-primary transition-colors"
                    >
                        Bioodev
                    </a>.
                </p>
            </div>
        </footer>
    );
};
