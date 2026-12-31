import React, { useEffect, useId, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useTranslation } from '../../i18n/translations';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { X, BookOpen, Copy, Check, ArrowSquareOut, ArrowsOut, ArrowsIn } from '@phosphor-icons/react';

interface ReadmeModalProps {
    isOpen: boolean;
    onClose: () => void;
    content: string;
    packageName: string;
}

export const ReadmeModal: React.FC<ReadmeModalProps> = ({ isOpen, onClose, content, packageName }) => {
    const t = useTranslation();
    const [isCopied, setIsCopied] = useState(false);
    const titleId = useId();
    const dialogRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);

    // Foco al abrir, trampa de foco con Tab, Escape para cerrar y retorno del foco al disparador.
    useEffect(() => {
        if (!isOpen) return;
        const opener = document.activeElement as HTMLElement | null;
        closeRef.current?.focus();
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
                return;
            }
            if (e.key !== 'Tab' || !dialogRef.current) return;
            const items = Array.from(
                dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
            );
            if (items.length === 0) return;
            const first = items[0];
            const last = items[items.length - 1];
            if (!dialogRef.current.contains(document.activeElement)) {
                e.preventDefault();
                first.focus();
            } else if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            opener?.focus?.();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="bg-surface w-full max-w-4xl max-h-[85vh] rounded-xl shadow-2xl flex flex-col overflow-hidden border border-line"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-4 border-b border-line bg-paper">
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary" aria-hidden="true" />
                        <h2 id={titleId} className="text-lg font-semibold text-ink">
                            {packageName} {t.readme}
                        </h2>
                    </div>
                    <button
                        ref={closeRef}
                        onClick={onClose}
                        aria-label={t.closeDialog}
                        className="p-2.5 text-muted hover:text-ink rounded-lg hover:bg-sunken transition-colors"
                    >
                        <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain p-6 bg-surface">
                    {content ? (
                        <article className="prose dark:prose-invert max-w-none prose-headings:scroll-mt-20 prose-a:text-primary hover:prose-a:text-primary prose-img:rounded-lg prose-img:max-w-full">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                rehypePlugins={[rehypeRaw]}
                                components={{
                                    img: ({ node, ...props }) => (
                                        <img {...props} className="max-w-full h-auto rounded-lg" loading="lazy" />
                                    ),
                                    a: ({ node, ...props }) => (
                                        <a {...props} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline" />
                                    )
                                }}
                            >
                                {content}
                            </ReactMarkdown>
                        </article>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-muted py-12">
                            <BookOpen className="w-12 h-12 mb-4 opacity-20" />
                            <p>{t.noReadme}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
