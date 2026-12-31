import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
    ShareNetwork,
    LinkSimple,
    QrCode,
    Check,
    DownloadSimple,
    X,
    XLogo,
    LinkedinLogo,
    WhatsappLogo,
    Butterfly,
    RedditLogo,
    TelegramLogo
} from '@phosphor-icons/react';
import { useTranslation } from '../../i18n/translations';

interface ShareMenuProps {
    /** Título que se comparte (p. ej. «Comparando a vs b | npm Scout»). */
    title: string;
    /** Clase extra del contenedor. */
    className?: string;
}

/** URL actual leída en el momento de la acción (no al renderizar): sigue la URL al sumar paquetes o navegar. */
const currentUrl = () => `${window.location.origin}${window.location.pathname}${window.location.search}`;

const NETWORKS = [
    { id: 'x', label: 'X', Icon: XLogo, href: (u: string, t: string) => `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { id: 'linkedin', label: 'LinkedIn', Icon: LinkedinLogo, href: (u: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { id: 'whatsapp', label: 'WhatsApp', Icon: WhatsappLogo, href: (u: string, t: string) => `https://wa.me/?text=${t}%20${u}` },
    { id: 'bluesky', label: 'Bluesky', Icon: Butterfly, href: (u: string, t: string) => `https://bsky.app/intent/compose?text=${t}%20${u}` },
    { id: 'reddit', label: 'Reddit', Icon: RedditLogo, href: (u: string, t: string) => `https://www.reddit.com/submit?url=${u}&title=${t}` },
    { id: 'telegram', label: 'Telegram', Icon: TelegramLogo, href: (u: string, t: string) => `https://t.me/share/url?url=${u}&text=${t}` }
] as const;

const itemClass =
    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-sunken focus-visible:bg-sunken focus-visible:outline-2 focus-visible:outline-primary';

export const ShareMenu = ({ title, className = '' }: ShareMenuProps) => {
    const t = useTranslation();
    const s = t.share;
    const menuId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const [open, setOpen] = useState(false);
    const [canNativeShare, setCanNativeShare] = useState(false);
    const [copied, setCopied] = useState(false);
    const [manualUrl, setManualUrl] = useState<string | null>(null);
    const [qrOpen, setQrOpen] = useState(false);
    const [qrUrl, setQrUrl] = useState('');
    const [qrError, setQrError] = useState(false);

    // Detección en el cliente (evita desajuste de hidratación).
    useEffect(() => {
        setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
        return () => clearTimeout(copiedTimer.current);
    }, []);

    const closeMenu = useCallback((restoreFocus = false) => {
        setOpen(false);
        setManualUrl(null);
        if (restoreFocus) buttonRef.current?.focus();
    }, []);

    // Esc y clic afuera: listeners propios del componente, activos solo con el menú abierto.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeMenu(true);
        };
        const onPointer = (e: PointerEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) closeMenu();
        };
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onPointer);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onPointer);
        };
    }, [open, closeMenu]);

    // Foco al primer elemento al abrir; flechas arriba/abajo recorren el menú.
    const onMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
        const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
        if (!items.length) return;
        const i = items.indexOf(document.activeElement as HTMLElement);
        let next = i;
        if (e.key === 'ArrowDown') next = (i + 1) % items.length;
        if (e.key === 'ArrowUp') next = (i - 1 + items.length) % items.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = items.length - 1;
        e.preventDefault();
        items[next].focus();
    };

    useEffect(() => {
        if (open) rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    }, [open]);

    const nativeShare = async () => {
        closeMenu();
        try {
            await navigator.share({ title, text: title, url: currentUrl() });
        } catch {
            /* cancelado por la persona usuaria */
        }
    };

    const copyLink = async () => {
        const url = currentUrl();
        let ok = false;
        try {
            await navigator.clipboard.writeText(url);
            ok = true;
        } catch {
            // Sin Clipboard API (contexto no seguro o permiso denegado): execCommand con un textarea temporal.
            const ta = document.createElement('textarea');
            ta.value = url;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
            document.body.appendChild(ta);
            ta.select();
            try {
                ok = document.execCommand('copy');
            } catch {
                ok = false;
            }
            ta.remove();
        }
        if (ok) {
            setManualUrl(null);
            setCopied(true);
            clearTimeout(copiedTimer.current);
            copiedTimer.current = setTimeout(() => setCopied(false), 2000);
        } else {
            setManualUrl(url); // último recurso: campo seleccionado para copiar a mano
        }
    };

    const openQr = () => {
        setQrUrl(currentUrl());
        setQrError(false);
        setQrOpen(true);
        closeMenu();
    };

    useEffect(() => {
        if (qrOpen) dialogRef.current?.showModal();
    }, [qrOpen]);

    const closeQr = () => {
        dialogRef.current?.close();
        setQrOpen(false);
        buttonRef.current?.focus();
    };

    // QR: librería cargada con import() solo al abrir el diálogo. Módulos oscuros sobre fondo blanco siempre.
    useEffect(() => {
        if (!qrOpen || !qrUrl) return;
        let cancelled = false;
        import('uqr')
            .then(({ encode }) => {
                if (cancelled || !canvasRef.current) return;
                const { data, size } = encode(qrUrl, { ecc: 'M', border: 0 });
                const quiet = 4;
                const scale = Math.max(4, Math.floor(512 / (size + quiet * 2)));
                const px = (size + quiet * 2) * scale;
                const canvas = canvasRef.current;
                canvas.width = px;
                canvas.height = px;
                const ctx = canvas.getContext('2d')!;
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, px, px);
                ctx.fillStyle = '#0F1714';
                for (let y = 0; y < size; y++)
                    for (let x = 0; x < size; x++)
                        if (data[y][x]) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
            })
            .catch(() => !cancelled && setQrError(true));
        return () => {
            cancelled = true;
        };
    }, [qrOpen, qrUrl]);

    const downloadQr = () => {
        canvasRef.current?.toBlob((blob) => {
            if (!blob) return;
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'npm-scout-qr.png';
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        }, 'image/png');
    };

    // El menú solo existe tras un clic (cliente): la URL se lee al abrirlo, no en el HTML estático.
    const shareUrl = open ? currentUrl() : '';

    return (
        <div ref={rootRef} className={`relative inline-block ${className}`}>
            <button
                ref={buttonRef}
                type="button"
                onClick={() => (open ? closeMenu() : setOpen(true))}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? menuId : undefined}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:bg-sunken focus-visible:outline-2 focus-visible:outline-primary"
            >
                <ShareNetwork className="h-5 w-5 text-primary" weight="duotone" aria-hidden="true" />
                {s.button}
            </button>

            {open && (
                <div
                    id={menuId}
                    role="menu"
                    aria-label={s.menu}
                    onKeyDown={onMenuKeyDown}
                    className="absolute left-0 z-50 mt-2 w-64 rounded-xl border border-line bg-surface p-1.5 shadow-lg md:left-auto md:right-0"
                >
                    {canNativeShare && (
                        <button type="button" role="menuitem" className={itemClass} onClick={nativeShare}>
                            <ShareNetwork className="h-5 w-5 text-primary" aria-hidden="true" />
                            {s.native}
                        </button>
                    )}
                    <button type="button" role="menuitem" className={itemClass} onClick={copyLink}>
                        {copied ? (
                            <Check className="h-5 w-5 text-ok" weight="bold" aria-hidden="true" />
                        ) : (
                            <LinkSimple className="h-5 w-5 text-primary" aria-hidden="true" />
                        )}
                        {copied ? s.copied : s.copyLink}
                    </button>
                    <span className="sr-only" role="status" aria-live="polite">
                        {copied ? s.copied : ''}
                    </span>
                    {manualUrl && (
                        <div className="px-3 pb-2 pt-1">
                            <label className="mb-1 block text-xs text-muted" htmlFor={`${menuId}-manual`}>
                                {s.copyFailed}
                            </label>
                            <input
                                id={`${menuId}-manual`}
                                readOnly
                                value={manualUrl}
                                onFocus={(e) => e.currentTarget.select()}
                                className="w-full rounded-md border border-line bg-paper px-2 py-1 font-mono text-xs text-ink"
                            />
                        </div>
                    )}
                    <button type="button" role="menuitem" className={itemClass} onClick={openQr}>
                        <QrCode className="h-5 w-5 text-primary" aria-hidden="true" />
                        {s.qr}
                    </button>
                    <div role="separator" className="my-1.5 border-t border-line" />
                    <div role="none" className="px-3 pb-1 pt-0.5 text-xs font-medium text-muted">
                        {s.on}
                    </div>
                    {NETWORKS.map(({ id, label, Icon, href }) => (
                        <a
                            key={id}
                            role="menuitem"
                            className={itemClass}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-network={id}
                            href={href(encodeURIComponent(shareUrl), encodeURIComponent(title))}
                            onClick={() => setTimeout(() => closeMenu(), 0)}
                        >
                            <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                            {label}
                        </a>
                    ))}
                </div>
            )}

            {qrOpen && (
                <dialog
                    ref={dialogRef}
                    aria-labelledby={`${menuId}-qr-title`}
                    onClose={() => setQrOpen(false)}
                    onClick={(e) => e.target === e.currentTarget && closeQr()}
                    className="m-auto w-[min(92vw,24rem)] max-h-[92dvh] overflow-y-auto rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/50"
                >
                    <div className="p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 id={`${menuId}-qr-title`} className="text-lg font-semibold">
                                {s.qrTitle}
                            </h2>
                            <button
                                type="button"
                                onClick={closeQr}
                                aria-label={s.close}
                                className="rounded-lg p-1.5 text-muted hover:bg-sunken focus-visible:outline-2 focus-visible:outline-primary"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>
                        {qrError ? (
                            <p className="text-sm text-bad">{s.qrError}</p>
                        ) : (
                            <canvas
                                ref={canvasRef}
                                role="img"
                                aria-label={`${s.qrTitle}: ${qrUrl}`}
                                className="mx-auto block aspect-square w-full max-w-56 rounded-lg bg-white"
                            />
                        )}
                        <p className="mt-3 break-all text-center font-mono text-xs text-muted">{qrUrl}</p>
                        <p className="mt-1 text-center text-sm text-muted">{s.qrHint}</p>
                        <button
                            type="button"
                            onClick={downloadQr}
                            disabled={qrError}
                            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
                        >
                            <DownloadSimple className="h-5 w-5" aria-hidden="true" />
                            {s.qrDownload}
                        </button>
                    </div>
                </dialog>
            )}
        </div>
    );
};
