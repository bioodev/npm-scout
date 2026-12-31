interface LogoProps {
    className?: string;
    title?: string;
}

/** Brújula minimalista: aro (currentColor) y aguja en forma de caret `>` (ámbar). */
export const Logo = ({ className = 'w-8 h-8', title }: LogoProps) => (
    <svg
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        role={title ? 'img' : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
    >
        <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="7" />
        <path
            d="M25 20.5 40.5 32 25 43.5"
            stroke="var(--c-accent)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

/** Wordmark `npm·scout` en JetBrains Mono. */
export const Wordmark = ({ className = 'text-xl' }: { className?: string }) => (
    <span className={`font-mono font-bold tracking-tight text-ink ${className}`}>
        npm<span className="text-accent">·</span>scout
    </span>
);

export const BrandLink = () => (
    <a href="/" className="flex items-center gap-2.5 text-primary" aria-label="npm Scout">
        <Logo className="w-8 h-8 sm:w-9 sm:h-9" />
        <Wordmark className="text-base sm:text-xl" />
    </a>
);
