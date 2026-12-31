import React from 'react';
import { useTranslation } from '../../i18n/translations';
import { PackageSearch } from './PackageSearch';

export const Hero = () => {
    const t = useTranslation();

    return (
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[60vh] text-center pointer-events-none">
            <div className="pointer-events-auto w-full">
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-ink mb-6 text-balance">
                    {t.heroTitle} <span className="text-primary">{t.heroTitleHighlight}</span>
                </h1>
                <p className="text-lg md:text-xl text-muted mb-12 max-w-2xl mx-auto px-4">
                    {t.heroSubtitle}
                </p>

                <div className="w-full max-w-2xl mx-auto px-4">
                    <PackageSearch />
                </div>

                <div className="mt-12 flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-muted justify-center">
                    <span className="font-medium">{t.popular}</span>
                    <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
                        <a href="/compare/react+vue+svelte" className="text-primary hover:underline">react vs vue vs svelte</a>
                        <span className="hidden sm:inline text-subtle">|</span>
                        <a href="/compare/express+fastify+hono" className="text-primary hover:underline">express vs fastify vs hono</a>
                    </div>
                </div>
            </div>
        </div>
    );
};
