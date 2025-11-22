import React from 'react';
import { useTranslation } from '../../i18n/translations';
import { PackageSearch } from './PackageSearch';

export const Hero = () => {
    const t = useTranslation();

    return (
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[60vh] text-center pointer-events-none">
            <div className="pointer-events-auto w-full">
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
                    {t.heroTitle} <span className="text-indigo-600 dark:text-indigo-400">{t.heroTitleHighlight}</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-12 max-w-2xl mx-auto px-4">
                    {t.heroSubtitle}
                </p>

                <div className="w-full max-w-2xl mx-auto px-4">
                    <PackageSearch />
                </div>

                <div className="mt-12 flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-slate-500 dark:text-slate-400 justify-center">
                    <span className="font-medium">{t.popular}</span>
                    <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
                        <a href="/compare/react+vue+svelte" className="text-indigo-600 dark:text-indigo-400 hover:underline">react vs vue vs svelte</a>
                        <span className="hidden sm:inline text-slate-300 dark:text-slate-600">|</span>
                        <a href="/compare/express+fastify+hono" className="text-indigo-600 dark:text-indigo-400 hover:underline">express vs fastify vs hono</a>
                    </div>
                </div>
            </div>
        </div>
    );
};
