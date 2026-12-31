import React from 'react';
import { useTranslation } from '../../i18n/translations';
import { PackageSearch } from './PackageSearch';

export const Hero = () => {
    const t = useTranslation();

    return (
        <div className="relative z-10 flex flex-1 min-h-0 flex-col items-center justify-center text-center pointer-events-none">
            <div className="pointer-events-auto w-full">
                <h1 className="font-extrabold tracking-tight text-ink mb-[clamp(0.5rem,2.5dvh,1.5rem)] text-balance leading-[1.1] text-[clamp(1.75rem,min(7vw,6.5dvh),3rem)]">
                    {t.heroTitle} <span className="text-primary">{t.heroTitleHighlight}</span>
                </h1>
                <p className="text-muted mb-[clamp(1rem,4dvh,3rem)] max-w-2xl mx-auto px-4 text-[clamp(0.9rem,min(4vw,2.6dvh),1.25rem)] leading-snug">
                    {t.heroSubtitle}
                </p>

                <div className="w-full max-w-2xl mx-auto px-4">
                    <PackageSearch mode="compare" />
                </div>

                <div className="mt-[clamp(1rem,4dvh,3rem)] flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-muted justify-center">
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
