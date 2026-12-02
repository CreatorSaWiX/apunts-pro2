import React, { useEffect, useRef, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { m as motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import { ArrowLeft, ArrowRight, FileText, X } from 'lucide-react';
import { MarkdownRenderer } from "../markdown/MarkdownRenderer";
import Spinner from '../components/ui/Spinner';
import { checkPdfsAvailability } from '../lib/mediaUtils';
import { getCachedNotes, loadAllPersonalNotes } from '../hooks/useAvailableSubjects';
import { useTopicToc } from '../components/topic/useTopicToc';
import { DesktopTableOfContents, MobileTableOfContents } from '../components/topic/TableOfContents';
import type { PersonalNote } from 'content-collections';


const TopicPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { t, i18n } = useTranslation();
    const preferredLang = i18n.language;
    
    const [allPersonalNotes, setAllPersonalNotes] = useState<PersonalNote[]>(() => getCachedNotes() || []);
    const [isLoading, setIsLoading] = useState<boolean>(() => getCachedNotes() === null);

    useEffect(() => {
        if (getCachedNotes() !== null) {
            setIsLoading(false);
            return;
        }
        let isMounted = true;
        loadAllPersonalNotes()
            .then(notes => {
                if (isMounted) {
                    setAllPersonalNotes(notes);
                    setIsLoading(false);
                }
            })
            .catch(e => {
                console.error(e);
                if (isMounted) setIsLoading(false);
            });
        return () => { isMounted = false; };
    }, []);
    
    // PDF Download state
    const [availablePdfs, setAvailablePdfs] = useState<{ ca: boolean; es: boolean }>({ ca: false, es: false });
    const [isPdfMenuOpen, setIsPdfMenuOpen] = useState(false);
    useEffect(() => {
        setIsPdfMenuOpen(false);
    }, [id]);

    const topic = React.useMemo(() => {
        let found = allPersonalNotes.find(note => note.slug === id && note.lang === preferredLang);
        if (!found) {
            found = allPersonalNotes.find(note => note.slug === id && note.lang === 'ca');
        }
        return found;
    }, [id, preferredLang, allPersonalNotes]);

    // Scroll Progress
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    // Hierarchical Table of Contents (#, ##, ###) & live scroll-spy
    const contentRef = useRef<HTMLDivElement | null>(null);
    const tocKey = topic ? `${topic.slug}:${topic.lang}:${topic.content.length}` : '';
    const {
        headings,
        activeId,
        activeHeading,
        readProgress,
        scrollToHeading,
    } = useTopicToc(contentRef, tocKey);
    const hasToc = headings.length >= 2;

    // Desktop Focus Mode toggle (persisted so reader's preference carries across topics)
    const [isDesktopTocOpen, setIsDesktopTocOpen] = useState<boolean>(() => {
        if (typeof window === 'undefined') return true;
        try {
            return localStorage.getItem('apunts_desktop_toc_open') !== 'false';
        } catch {
            return true;
        }
    });

    const toggleDesktopToc = React.useCallback(() => {
        setIsDesktopTocOpen((prev) => {
            const next = !prev;
            try {
                localStorage.setItem('apunts_desktop_toc_open', String(next));
            } catch {
                // Ignore storage quota errors
            }
            return next;
        });
    }, []);

    const isLab = topic?.slug.includes('-lab-');
    const filename = topic ? topic.slug.replace(new RegExp(`^${topic.subject}-`), '') : '';

    const embeddedPdfUrl = React.useMemo(() => {
        if (!topic?.content) return null;
        const match = topic.content.match(/<object[^>]+data=["']([^"']+\.pdf)["']/i);
        return match ? match[1] : null;
    }, [topic?.content]);

    const { prevTopic, nextTopic } = React.useMemo(() => {
        if (!topic) return { prevTopic: undefined, nextTopic: undefined };

        const preferredLangMap = new Map();
        for (const n of allPersonalNotes) {
            if (n.lang === preferredLang && !n.draft) {
                preferredLangMap.set(n.slug, n);
            }
        }

        const filtered = allPersonalNotes.filter(t => {
            if (t.subject !== topic.subject || t.lang !== 'ca') return false;
            const tIsLab = t.slug.includes('-lab-');
            if (isLab ? !tIsLab : tIsLab) return false;
            if (t.draft) return false;
            return true;
        });

        const sorted = filtered
            .map(caTopic => preferredLangMap.get(caTopic.slug) || caTopic)
            .sort((a, b) => a.order - b.order);

        const currentIndex = sorted.findIndex(t => t.slug === id);
        return {
            prevTopic: currentIndex > 0 ? sorted[currentIndex - 1] : undefined,
            nextTopic: currentIndex >= 0 && currentIndex < sorted.length - 1 ? sorted[currentIndex + 1] : undefined
        };
    }, [topic, isLab, preferredLang, id, allPersonalNotes]);

    useEffect(() => {
        if (!window.location.hash) {
            window.scrollTo(0, 0);
        }

        if (topic && filename) {
            const controller = new AbortController();
            let isMounted = true;

            checkPdfsAvailability(
                `/pdfs/${topic.subject}/ca/${filename}.pdf`,
                `/pdfs/${topic.subject}/es/${filename}.pdf`,
                controller.signal
            ).then((availability) => {
                if (isMounted) setAvailablePdfs(availability);
            }).catch((err) => {
                if (err?.name !== 'AbortError' && isMounted) {
                    setAvailablePdfs({ ca: false, es: false });
                }
            });

            return () => {
                isMounted = false;
                controller.abort();
            };
        }
    }, [id, topic, filename]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center w-full relative z-10">
                <Spinner size="xl" variant="primary" />
            </div>
        );
    }

    if (!topic || topic.draft) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="min-h-screen relative z-10">
            {/* Reading Progress Bar - Sticky Top */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-[3px] origin-left z-50"
                style={{
                    scaleX,
                    background: 'linear-gradient(to right, var(--primary, #38bdf8), var(--accent, #818cf8))',
                    boxShadow: '0 0 12px rgba(var(--primary-rgb, 56, 189, 248), 0.55)',
                }}
            />

            {/* Mobile & Tablet Floating Top Glass TOC Pill + BottomSheet (< xl) */}
            {hasToc && (
                <MobileTableOfContents
                    headings={headings}
                    activeId={activeId}
                    activeHeading={activeHeading}
                    readProgress={readProgress}
                    onSelect={scrollToHeading}
                />
            )}

            {/* Desktop Permanently-Fixed Right TOC Rail + Focus Mode Handle (xl+) */}
            {hasToc && (
                <DesktopTableOfContents
                    headings={headings}
                    activeId={activeId}
                    activeHeading={activeHeading}
                    readProgress={readProgress}
                    onSelect={scrollToHeading}
                    isOpen={isDesktopTocOpen}
                    onToggle={toggleDesktopToc}
                />
            )}

            <div
                className={`transition-[padding] duration-300 ease-out ${
                    hasToc && isDesktopTocOpen ? 'xl:pr-[308px] 2xl:pr-[324px]' : ''
                }`}
            >
                <article
                    className={`${hasToc ? 'pt-20' : 'pt-16'} sm:pt-24 md:pt-28 pb-28 md:pb-20 px-4 sm:px-8 max-w-5xl mx-auto w-full`}
                >
                        {/* Header */}
                        <div className="mb-8 border-b border-white/5 pb-8 relative">
                    {/* PDF Download Button UI - Absolute Floating */}
                    <div className={`absolute top-0 right-0 z-20 ${(availablePdfs.ca || availablePdfs.es || embeddedPdfUrl) ? '' : 'hidden'}`}>
                        {embeddedPdfUrl ? (
                            <a
                                href={embeddedPdfUrl}
                                download={embeddedPdfUrl.split('/').pop() || 'document.pdf'}
                                className="flex flex-col items-center justify-center gap-1 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl border transition select-none bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20 hover:border-red-500/40 hover:text-red-300 shadow-lg shadow-red-950/10 group min-w-15 cursor-pointer no-underline active:scale-95"
                                aria-label={t('downloadPDF', 'Descarregar PDF')}
                                title={t('downloadPDF', 'Descarregar PDF')}
                            >
                                <FileText size={18} className="group-hover:scale-110 transition-transform duration-300" />
                                <span>PDF</span>
                            </a>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setIsPdfMenuOpen(!isPdfMenuOpen)}
                                className="flex flex-col items-center justify-center gap-1 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl border transition select-none bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20 hover:border-red-500/40 hover:text-red-300 shadow-lg shadow-red-950/10 group min-w-15 cursor-pointer active:scale-95"
                                aria-label="Veure document"
                            >
                                <FileText size={18} className="group-hover:scale-110 transition-transform duration-300" />
                                <span>PDF</span>
                            </button>
                        )}
                            
                            <AnimatePresence>
                                {isPdfMenuOpen && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 5, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute right-0 top-full mt-2 w-48 bg-[#0b1221] border border-red-500/20 rounded-xl shadow-[0_10px_40px_-10px_rgba(239,68,68,0.2)] overflow-hidden"
                                    >
                                        <div className="p-2 border-b border-red-500/10 flex justify-between items-center text-[10px] text-red-400/70 font-bold uppercase tracking-widest">
                                            {t('topic.pdfLanguage', 'Idioma')}
                                            <button
                                                type="button"
                                                onClick={() => setIsPdfMenuOpen(false)}
                                                className="hover:text-red-300 p-1 rounded-md hover:bg-red-500/10 transition-colors"
                                                aria-label="Tancar">
                                                <X size={12} />
                                            </button>
                                        </div>
                                        <div className="p-1">
                                            {availablePdfs.ca && (
                                                <a 
                                                    href={`/pdfs/${topic.subject}/ca/${filename}.pdf`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={() => setIsPdfMenuOpen(false)}
                                                    className="flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-red-500/10 rounded-lg transition-colors group"
                                                >
                                                    <FileText size={14} className="text-red-400/50 group-hover:text-red-400 transition-colors" />
                                                    CA
                                                </a>
                                            )}
                                            {availablePdfs.es && (
                                                <a 
                                                    href={`/pdfs/${topic.subject}/es/${filename}.pdf`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={() => setIsPdfMenuOpen(false)}
                                                    className="flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-red-500/10 rounded-lg transition-colors group"
                                                >
                                                    <FileText size={14} className="text-red-400/50 group-hover:text-red-400 transition-colors" />
                                                    ES
                                                </a>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                    <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight mb-4 pr-20 break-words">
                        {topic.title}
                    </h1>

                    <div className="flex flex-col gap-4">
                        {topic.description && (
                            <div className="text-slate-400 text-sm font-mono max-w-4xl leading-relaxed">
                                {topic.description}
                            </div>
                        )}
                    </div>
                        </div>

                        {/* Content */}
                        <div ref={contentRef} className="prose prose-invert prose-lg max-w-none heading-reset">
                            <MarkdownRenderer content={topic.content} />
                        </div>

                        {/* Navigation Footer */}
                        <div className="mt-20 pt-10 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-6">
                            {prevTopic ? (
                                <Link
                                    to={`/tema/${prevTopic.slug}`}
                                    className="group relative p-6 rounded-3xl border border-white/5 bg-white/2 hover:bg-white/4 hover:border-white/10 transition overflow-hidden"
                                >
                                    <div
                                        className="absolute inset-0 bg-linear-to-r from-sky-500/0 via-sky-500/0 to-sky-500/0 group-hover:via-sky-500/5 transition duration-500" />
                                    <div className="relative z-10">
                                        <div
                                            className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                            <ArrowLeft size={12} /> {t('common.previous', 'Anterior')}
                                        </div>
                                        <div
                                            className="text-xl font-bold text-slate-200 group-hover:text-white transition-colors">
                                            {prevTopic.title}
                                        </div>
                                    </div>
                                </Link>
                            ) : <div />}

                            {nextTopic ? (
                                <Link
                                    to={`/tema/${nextTopic.slug}`}
                                    className="group relative p-6 rounded-3xl border border-white/5 bg-white/2 hover:bg-white/4 hover:border-white/10 transition overflow-hidden text-right"
                                >
                                    <div
                                        className="absolute inset-0 bg-linear-to-l from-sky-500/0 via-sky-500/0 to-sky-500/0 group-hover:via-sky-500/5 transition duration-500" />
                                    <div className="relative z-10">
                                        <div
                                            className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2 flex items-center justify-end gap-2">
                                            {t('common.next', 'Següent')} <ArrowRight size={12} />
                                        </div>
                                        <div
                                            className="text-xl font-bold text-slate-200 group-hover:text-white transition-colors">
                                            {nextTopic.title}
                                        </div>
                                    </div>
                                </Link>
                            ) : <div />}
                        </div>
                    </article>
                </div>
            </div>
    );
};

export default TopicPage;
