import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useTranslation } from '../../i18n/translations';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { X, BookOpen, Copy, Check, ExternalLink, Maximize2, Minimize2 } from 'lucide-react';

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
                className="bg-white dark:bg-gray-900 w-full max-w-4xl max-h-[85vh] rounded-xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {packageName} {t.readme}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-white dark:bg-gray-950">
                    {content ? (
                        <article className="prose prose-slate dark:prose-invert max-w-none prose-headings:scroll-mt-20 prose-a:text-indigo-600 dark:prose-a:text-indigo-400 hover:prose-a:text-indigo-500 prose-img:rounded-lg prose-img:max-w-full">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                rehypePlugins={[rehypeRaw]}
                                components={{
                                    img: ({ node, ...props }) => (
                                        <img {...props} className="max-w-full h-auto rounded-lg" loading="lazy" />
                                    ),
                                    a: ({ node, ...props }) => (
                                        <a {...props} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline" />
                                    )
                                }}
                            >
                                {content}
                            </ReactMarkdown>
                        </article>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400 py-12">
                            <BookOpen className="w-12 h-12 mb-4 opacity-20" />
                            <p>{t.noReadme}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
