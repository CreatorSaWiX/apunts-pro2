import React, { useEffect, useRef, useState } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import { AlignLeft, ArrowUp, ChevronDown, ChevronLeft, PanelRightClose } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BottomSheet from '../ui/mobile/BottomSheet';
import type { TocHeading } from './useTopicToc';

interface TocSharedProps {
    headings: TocHeading[];
    activeId: string;
    activeHeading: TocHeading | null;
    readProgress: number;
    onSelect: (id: string) => void;
}

interface DesktopTocProps extends TocSharedProps {
    isOpen: boolean;
    onToggle: () => void;
}

const DEPTH_PADDING_DESKTOP: Record<0 | 1 | 2, string> = {
    0: 'pl-3.5',
    1: 'pl-6',
    2: 'pl-8.5',
};

const DEPTH_PADDING_MOBILE: Record<0 | 1 | 2, string> = {
    0: 'pl-3.5',
    1: 'pl-7',
    2: 'pl-10',
};

/**
 * Desktop Editorial Fixed Right Rail (xl+) with Collapsible Focus Mode
 * - Stays permanently anchored on the right while scrolling (`position: fixed`),
 *   aligned to the same `top-6` baseline as the top-left NavigationPill and
 *   stopping cleanly above the bottom-right ChatBot FAB.
 * - Can be collapsed into a symmetrical flush-right obsidian glass handle
 *   (`top-6 right-0`, matching the left-edge scroll-docked nav handle) so the
 *   reader can focus purely on the centered notes content and reopen anytime.
 */
export const DesktopTableOfContents: React.FC<DesktopTocProps> = ({
    headings,
    activeId,
    readProgress,
    onSelect,
    isOpen,
    onToggle,
}) => {
    const { t } = useTranslation();
    const listRef = useRef<HTMLDivElement | null>(null);
    const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

    // Keep the active TOC button smoothly centered inside the TOC container only
    useEffect(() => {
        if (!isOpen) return;
        const container = listRef.current;
        const activeBtn = itemRefs.current.get(activeId);
        if (!container || !activeBtn) return;

        const containerRect = container.getBoundingClientRect();
        const btnRect = activeBtn.getBoundingClientRect();
        const relativeTop = btnRect.top - containerRect.top;
        const relativeBottom = btnRect.bottom - containerRect.top;

        const comfortMargin = 56;
        if (relativeTop < comfortMargin || relativeBottom > containerRect.height - comfortMargin) {
            const targetScroll =
                container.scrollTop +
                relativeTop -
                containerRect.height / 2 +
                btnRect.height / 2;
            container.scrollTo({
                top: Math.max(0, targetScroll),
                behavior: 'smooth',
            });
        }
    }, [activeId, isOpen]);

    if (headings.length < 2) return null;

    const scrollToTop = () => {
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    };

    const ringRadius = 7.5;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringOffset = ringCircumference * (1 - readProgress / 100);

    return (
        <div className="topic-toc-rail hidden xl:block">
            <AnimatePresence mode="wait" initial={false}>
                {isOpen ? (
                    <motion.aside
                        key="desktop-toc-panel"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{
                            opacity: 0,
                            x: 20,
                            transition: { duration: 0.15, ease: 'easeIn' },
                        }}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-label={t('topic.toc.onThisPage', 'En aquesta pàgina')}
                        className="fixed top-6 right-6 z-40 w-[252px] 2xl:w-[264px] max-h-[calc(100vh-7.5rem)] flex flex-col"
                    >
                        {/* Editorial Header + Focus Mode Collapse Button + Progress Hairline */}
                        <div className="pb-3 mb-2 shrink-0">
                            <div className="flex items-center justify-between gap-2 mb-2.5">
                                <div className="flex items-center gap-2 min-w-0 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                                    <AlignLeft
                                        size={12}
                                        className="shrink-0"
                                        style={{ color: 'var(--accent, #38bdf8)' }}
                                    />
                                    <span className="truncate">
                                        {t('topic.toc.onThisPage', 'En aquesta pàgina')}
                                    </span>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                    <span className="text-[10px] font-mono tabular-nums text-slate-500">
                                        {readProgress}%
                                    </span>
                                    <button
                                        type="button"
                                        onClick={onToggle}
                                        title={t('topic.toc.hideToc', 'Mode enfoc (amagar índex)')}
                                        aria-label={t('topic.toc.hideToc', 'Mode enfoc (amagar índex)')}
                                        className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/[0.06] active:scale-95 transition-all cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30"
                                    >
                                        <PanelRightClose size={14} />
                                    </button>
                                </div>
                            </div>

                            {/* Hairline live progress track */}
                            <div className="h-[1.5px] w-full rounded-full bg-white/[0.06] overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-[width] duration-150 ease-out"
                                    style={{
                                        width: `${readProgress}%`,
                                        background:
                                            'linear-gradient(to right, var(--primary, #0ea5e9), var(--accent, #38bdf8))',
                                        boxShadow:
                                            '0 0 10px rgba(var(--primary-rgb, 14, 165, 233), 0.55)',
                                    }}
                                />
                            </div>
                        </div>

                        {/* Scrollable Hierarchical Rail */}
                        <nav
                            ref={listRef}
                            className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain pr-2 py-1 toc-scrollbar toc-scroll-mask"
                        >
                            <div className="relative border-l border-white/[0.08]">
                                {headings.map((heading, idx) => {
                                    const isActive = heading.id === activeId;
                                    const isTopSection = heading.depth === 0;
                                    const prevHeading = idx > 0 ? headings[idx - 1] : null;
                                    const addSectionGap = isTopSection && prevHeading !== null;

                                    return (
                                        <button
                                            key={heading.id}
                                            ref={(el) => {
                                                if (el) itemRefs.current.set(heading.id, el);
                                                else itemRefs.current.delete(heading.id);
                                            }}
                                            type="button"
                                            onClick={() => onSelect(heading.id)}
                                            title={heading.text}
                                            aria-current={isActive ? 'location' : undefined}
                                            className={`group relative w-full text-left pr-2 transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/25 rounded-r-md ${DEPTH_PADDING_DESKTOP[heading.depth]} ${addSectionGap ? 'mt-2.5' : 'mt-0.5'} ${isTopSection ? 'py-1.5' : 'py-1'} ${
                                                isActive
                                                    ? 'text-white'
                                                    : isTopSection
                                                        ? 'text-slate-300/75 hover:text-white'
                                                        : heading.depth === 1
                                                            ? 'text-slate-400/70 hover:text-slate-200'
                                                            : 'text-slate-500 hover:text-slate-300'
                                            }`}
                                        >
                                            {/* Animated luminous "where you are" rail indicator */}
                                            {isActive && (
                                                <motion.span
                                                    layoutId="desktop-toc-active-rail"
                                                    transition={{
                                                        type: 'spring',
                                                        stiffness: 380,
                                                        damping: 30,
                                                    }}
                                                    className="absolute -left-[1.5px] top-1 bottom-1 w-[2px] rounded-full"
                                                    style={{
                                                        background:
                                                            'linear-gradient(to bottom, var(--primary, #0ea5e9), var(--accent, #38bdf8))',
                                                        boxShadow:
                                                            '0 0 12px rgba(var(--primary-rgb, 14, 165, 233), 0.85), 0 0 24px rgba(var(--primary-rgb, 14, 165, 233), 0.35)',
                                                    }}
                                                />
                                            )}

                                            {/* Subtle hierarchy branch dot for nested headings */}
                                            {heading.depth > 0 && (
                                                <span
                                                    aria-hidden="true"
                                                    className={`absolute top-1/2 -translate-y-1/2 rounded-full transition-all duration-200 ${
                                                        heading.depth === 1 ? 'left-3.5 w-1 h-1' : 'left-6 w-1 h-1'
                                                    } ${
                                                        isActive
                                                            ? 'opacity-100 scale-125'
                                                            : 'bg-slate-600/70 group-hover:bg-slate-400'
                                                    }`}
                                                    style={
                                                        isActive
                                                            ? {
                                                                backgroundColor: 'var(--accent, #38bdf8)',
                                                                boxShadow: '0 0 8px rgba(var(--accent-rgb, 56, 189, 248), 0.8)',
                                                            }
                                                            : undefined
                                                    }
                                                />
                                            )}

                                            <span
                                                className={`toc-item-label block leading-snug line-clamp-2 transition-transform duration-200 ${
                                                    isActive ? 'translate-x-0.5' : ''
                                                } ${
                                                    isTopSection
                                                        ? isActive
                                                            ? 'text-[12.5px] font-semibold tracking-[-0.01em]'
                                                            : 'text-[12.5px] font-medium tracking-[-0.01em]'
                                                        : heading.depth === 1
                                                            ? isActive
                                                                ? 'text-[12px] font-medium'
                                                                : 'text-[12px] font-normal'
                                                            : isActive
                                                                ? 'text-[11.5px] font-medium'
                                                                : 'text-[11.5px] font-normal'
                                                }`}
                                                dangerouslySetInnerHTML={{ __html: heading.html }}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </nav>

                        {/* Subtle Back-to-top Footer */}
                        <AnimatePresence>
                            {readProgress > 6 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 6 }}
                                    transition={{ duration: 0.2 }}
                                    className="pt-2.5 mt-2 border-t border-white/[0.06] shrink-0"
                                >
                                    <button
                                        type="button"
                                        onClick={scrollToTop}
                                        className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-200 transition-colors cursor-pointer group"
                                    >
                                        <ArrowUp
                                            size={12}
                                            className="transition-transform duration-200 group-hover:-translate-y-0.5"
                                        />
                                        <span>{t('topic.toc.backToTop', 'Tornar a dalt')}</span>
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.aside>
                ) : (
                    /* Focus Mode Collapsed Right-Edge Handle — architectural twin of the left nav dock */
                    <motion.button
                        key="desktop-toc-reopen-handle"
                        type="button"
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{
                            opacity: 0,
                            x: 18,
                            transition: { duration: 0.12, ease: 'easeIn' },
                        }}
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        onClick={onToggle}
                        aria-label={t('topic.toc.showToc', 'Obrir índex')}
                        title={t('topic.toc.showToc', 'Obrir índex')}
                        className="group fixed top-6 right-0 z-40 flex items-center gap-2 pl-2.5 pr-3 py-2.5 rounded-l-2xl rounded-r-none bg-[#0B1120]/88 backdrop-blur-[32px] border border-white/[0.14] border-r-0 shadow-[-8px_16px_40px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.16)] hover:bg-[#0F172A]/95 hover:border-white/25 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                        style={{
                            WebkitBackdropFilter: 'blur(32px)',
                            WebkitTransform: 'translateZ(0)',
                            transform: 'translateZ(0)',
                        }}
                    >
                        {/* Luminous right-edge subject accent bar */}
                        <span
                            aria-hidden="true"
                            className="absolute right-0 inset-y-2.5 w-[2px] rounded-l-full opacity-75 group-hover:opacity-100 transition-opacity"
                            style={{
                                background:
                                    'linear-gradient(to bottom, var(--primary, #0ea5e9), var(--accent, #38bdf8))',
                                boxShadow:
                                    '0 0 10px rgba(var(--primary-rgb, 14, 165, 233), 0.75)',
                            }}
                        />

                        <ChevronLeft
                            size={12}
                            className="text-slate-500 group-hover:text-white group-hover:-translate-x-0.5 transition-all duration-200"
                        />

                        {/* Miniature circular progress ring + TOC icon */}
                        <span className="relative w-5 h-5 flex items-center justify-center shrink-0">
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 20 20"
                                className="-rotate-90"
                                aria-hidden="true"
                            >
                                <circle
                                    cx="10"
                                    cy="10"
                                    r={ringRadius}
                                    fill="none"
                                    stroke="rgba(255,255,255,0.14)"
                                    strokeWidth="1.75"
                                />
                                <circle
                                    cx="10"
                                    cy="10"
                                    r={ringRadius}
                                    fill="none"
                                    stroke="var(--accent, #38bdf8)"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    strokeDasharray={ringCircumference}
                                    strokeDashoffset={ringOffset}
                                    className="transition-[stroke-dashoffset] duration-150 ease-out"
                                />
                            </svg>
                            <AlignLeft
                                size={9}
                                className="absolute text-slate-300 group-hover:text-white transition-colors"
                                aria-hidden="true"
                            />
                        </span>
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
};

/**
 * Mobile & Tablet Floating Top Glass TOC Pill + Native BottomSheet (< xl)
 * - Mobile (< 768px & touch-landscape): centered at top-3, zero overlap with
 *   bottom NavigationPill (bottom-4) or ChatBot FAB (bottom-24 right-4).
 * - Tablet / compact desktop (768px..1279px): aligned at top-6 right-6,
 *   mirroring the top-left desktop NavigationPill.
 */
export const MobileTableOfContents: React.FC<TocSharedProps> = ({
    headings,
    activeId,
    activeHeading,
    readProgress,
    onSelect,
}) => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const activeSheetItemRef = useRef<HTMLButtonElement | null>(null);

    // Scroll active heading into view inside the BottomSheet when opened
    useEffect(() => {
        if (!isOpen) return;
        const timer = window.setTimeout(() => {
            activeSheetItemRef.current?.scrollIntoView({
                block: 'center',
                behavior: 'smooth',
            });
        }, 120);
        return () => window.clearTimeout(timer);
    }, [isOpen]);

    if (headings.length < 2) return null;

    const ringRadius = 7.5;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringOffset = ringCircumference * (1 - readProgress / 100);

    const handleSelectFromSheet = (id: string) => {
        setIsOpen(false);
        // Wait two frames so BottomSheet releases body overflow lock before scrolling
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                onSelect(id);
            });
        });
    };

    return (
        <>
            <div className="topic-toc-trigger xl:hidden fixed top-3 inset-x-3 sm:inset-x-6 md:inset-x-auto md:top-6 md:right-6 touch-landscape:top-3 touch-landscape:inset-x-3 touch-landscape:right-auto z-40 flex justify-center md:justify-end touch-landscape:justify-center pointer-events-none">
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setIsOpen(true)}
                    aria-expanded={isOpen}
                    aria-label={t('topic.toc.onThisPage', 'En aquesta pàgina')}
                    className="pointer-events-auto group relative flex items-center gap-2.5 pl-2.5 pr-3.5 py-2 rounded-full bg-[#0B1120]/82 backdrop-blur-[32px] border border-white/[0.12] hover:border-white/[0.22] shadow-[0_14px_36px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.16)] transition-colors max-w-[min(92vw,360px)] md:max-w-[270px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                    style={{
                        WebkitBackdropFilter: 'blur(32px)',
                        WebkitTransform: 'translateZ(0)',
                        transform: 'translateZ(0)',
                    }}
                >
                    {/* Top specular reflection */}
                    <span
                        aria-hidden="true"
                        className="absolute inset-x-5 -top-px h-px bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none"
                    />

                    {/* Circular reading progress ring */}
                    <span className="relative w-5 h-5 flex items-center justify-center shrink-0">
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            className="-rotate-90"
                            aria-hidden="true"
                        >
                            <circle
                                cx="10"
                                cy="10"
                                r={ringRadius}
                                fill="none"
                                stroke="rgba(255,255,255,0.12)"
                                strokeWidth="1.75"
                            />
                            <circle
                                cx="10"
                                cy="10"
                                r={ringRadius}
                                fill="none"
                                stroke="var(--accent, #38bdf8)"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeDasharray={ringCircumference}
                                strokeDashoffset={ringOffset}
                                className="transition-[stroke-dashoffset] duration-150 ease-out"
                            />
                        </svg>
                        <AlignLeft
                            size={9}
                            className="absolute text-slate-200"
                            aria-hidden="true"
                        />
                    </span>

                    {/* Live current section label */}
                    <div className="min-w-0 flex-1 overflow-hidden text-left">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                                key={activeHeading?.id || 'toc-default'}
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.16, ease: 'easeOut' }}
                                className="toc-item-label block text-[12px] font-semibold text-slate-100 truncate tracking-[-0.01em]"
                                dangerouslySetInnerHTML={{
                                    __html:
                                        activeHeading?.html ||
                                        t('topic.toc.onThisPage', 'En aquesta pàgina'),
                                }}
                            />
                        </AnimatePresence>
                    </div>

                    {/* Reading percentage + chevron */}
                    <div className="flex items-center gap-1 shrink-0 pl-1 border-l border-white/[0.08]">
                        <span className="text-[10px] font-mono tabular-nums text-slate-400">
                            {readProgress}%
                        </span>
                        <ChevronDown
                            size={13}
                            className={`text-slate-400 group-hover:text-white transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                            }`}
                        />
                    </div>
                </motion.button>
            </div>

            {/* Hierarchical TOC BottomSheet */}
            <BottomSheet
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                title={t('topic.toc.onThisPage', 'En aquesta pàgina')}
                subtitle={`${headings.length} ${t('topic.toc.sections', 'seccions')} · ${readProgress}%`}
            >
                <div className="relative border-l border-white/[0.1] ml-1.5 space-y-0.5 pb-2">
                    {headings.map((heading, idx) => {
                        const isActive = heading.id === activeId;
                        const isTopSection = heading.depth === 0;
                        const prevHeading = idx > 0 ? headings[idx - 1] : null;
                        const addSectionGap = isTopSection && prevHeading !== null;

                        return (
                            <button
                                key={heading.id}
                                ref={isActive ? activeSheetItemRef : undefined}
                                type="button"
                                onClick={() => handleSelectFromSheet(heading.id)}
                                aria-current={isActive ? 'location' : undefined}
                                className={`relative w-full text-left pr-3.5 py-2.5 min-h-[42px] rounded-r-xl transition-colors flex items-center gap-2.5 cursor-pointer ${DEPTH_PADDING_MOBILE[heading.depth]} ${addSectionGap ? 'mt-2' : ''} ${
                                    isActive
                                        ? 'bg-white/[0.08] text-white'
                                        : isTopSection
                                            ? 'text-slate-200 active:bg-white/[0.06]'
                                            : heading.depth === 1
                                                ? 'text-slate-400 active:bg-white/[0.05]'
                                                : 'text-slate-500 active:bg-white/[0.05]'
                                }`}
                            >
                                {/* Active rail bar */}
                                {isActive && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute -left-[1.5px] top-1.5 bottom-1.5 w-[2.5px] rounded-full"
                                        style={{
                                            background:
                                                'linear-gradient(to bottom, var(--primary, #0ea5e9), var(--accent, #38bdf8))',
                                            boxShadow:
                                                '0 0 12px rgba(var(--primary-rgb, 14, 165, 233), 0.75)',
                                        }}
                                    />
                                )}

                                {/* Subtle level marker for nested entries */}
                                {heading.depth > 0 && (
                                    <span
                                        aria-hidden="true"
                                        className={`absolute top-1/2 -translate-y-1/2 rounded-full ${
                                            heading.depth === 1 ? 'left-4 w-1.5 h-1.5' : 'left-7 w-1 h-1'
                                        } ${isActive ? '' : 'bg-slate-600'}`}
                                        style={
                                            isActive
                                                ? { backgroundColor: 'var(--accent, #38bdf8)' }
                                                : undefined
                                        }
                                    />
                                )}

                                <span
                                    className={`toc-item-label block leading-snug ${
                                        isTopSection
                                            ? isActive
                                                ? 'text-[14px] font-semibold'
                                                : 'text-[14px] font-medium'
                                            : heading.depth === 1
                                                ? isActive
                                                    ? 'text-[13px] font-medium'
                                                    : 'text-[13px] font-normal'
                                                : isActive
                                                    ? 'text-[12.5px] font-medium'
                                                    : 'text-[12.5px] font-normal'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: heading.html }}
                                />
                            </button>
                        );
                    })}
                </div>
            </BottomSheet>
        </>
    );
};
