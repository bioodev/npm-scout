import { atom } from 'nanostores';

export type Language = 'en' | 'es';

// Get initial language from localStorage or browser preference
const getInitialLanguage = (): Language => {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('language')) {
        return localStorage.getItem('language') as Language;
    }
    if (typeof window !== 'undefined' && navigator.language.startsWith('es')) {
        return 'es';
    }
    return 'en';
};

export const languageStore = atom<Language>('en');

// Initialize on client side
if (typeof window !== 'undefined') {
    languageStore.set(getInitialLanguage());

    // Subscribe to changes to update localStorage
    languageStore.subscribe(lang => {
        localStorage.setItem('language', lang);
        // Update html lang attribute
        document.documentElement.lang = lang;
    });
}

export const setLanguage = (lang: Language) => {
    languageStore.set(lang);
};
