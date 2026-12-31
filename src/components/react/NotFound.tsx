import { useTranslation } from '../../i18n/translations';

export default function NotFound() {
    const t = useTranslation();
    return (
        <div className="text-center py-16">
            <p className="text-6xl font-extrabold text-primary mb-4" aria-hidden="true">404</p>
            <h1 className="text-3xl font-bold text-ink mb-3">{t.notFoundTitle}</h1>
            <p className="text-muted mb-6">{t.notFoundText}</p>
            <div className="flex flex-wrap justify-center gap-4">
                <a href="/" className="text-primary hover:underline py-2">{t.home}</a>
                <a href="/explore/" className="text-primary hover:underline py-2">{t.explore}</a>
            </div>
        </div>
    );
}
