import React, { useState } from 'react';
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

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
            <div
                className="bg-surface w-full max-w-4xl max-h-[85vh] rounded-xl shadow-2xl flex flex-col overflow-hidden border border-line"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-4 border-b border-line bg-paper">
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary" />
                        <h2 className="text-lg font-semibold text-ink">
                            {packageName} {t.readme}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-muted hover:text-ink rounded-lg hover:bg-sunken transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-surface">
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
