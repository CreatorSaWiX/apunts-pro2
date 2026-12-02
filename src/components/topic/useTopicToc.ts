import { useState, useEffect, useLayoutEffect, useCallback, useRef, useMemo } from 'react';

const useIsomorphicLayoutEffect =
    typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface TocHeading {
    id: string;
    level: 1 | 2 | 3;
    depth: 0 | 1 | 2;
    text: string;
    html: string;
}

/**
 * Produces compact, non-interactive HTML from an already rehype-sanitized heading
 * element so inline KaTeX formulas and inline code render cleanly inside TOC buttons.
 */
function buildSafeTocLabel(headingEl: HTMLElement): { text: string; html: string } {
    const clone = headingEl.cloneNode(true) as HTMLElement;

    // Drop hidden MathML fallbacks if present to keep TOC DOM minimal
    clone.querySelectorAll('.katex-mathml').forEach((n) => n.remove());

    // Unwrap interactive tags so TOC <button> never contains nested <a>/<button>
    clone.querySelectorAll('a, button').forEach((interactive) => {
        const span = document.createElement('span');
        span.innerHTML = interactive.innerHTML;
        interactive.replaceWith(span);
    });

    const text = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    const html = clone.innerHTML.trim();

    return { text, html };
}

export function useTopicToc(
    contentRef: React.RefObject<HTMLElement | null>,
    topicKey: string
) {
    const [headings, setHeadings] = useState<TocHeading[]>([]);
    const [activeId, setActiveId] = useState<string>('');
    const [readProgress, setReadProgress] = useState<number>(0);

    const clickLockUntilRef = useRef<number>(0);
    const headingsRef = useRef<TocHeading[]>([]);
    headingsRef.current = headings;

    // Extract headings synchronously before paint (zero layout shift on TopicPage)
    useIsomorphicLayoutEffect(() => {
        const container = contentRef.current;
        if (!container) {
            setHeadings([]);
            setActiveId('');
            return;
        }

        const extract = () => {
            const nodes = Array.from(
                container.querySelectorAll<HTMLElement>('[data-toc-heading]')
            );

            if (nodes.length === 0) {
                setHeadings([]);
                setActiveId('');
                return;
            }

            const raw = nodes
                .map((el) => {
                    const attrLevel = Number(el.getAttribute('data-toc-heading'));
                    const level = (attrLevel === 1 || attrLevel === 2 || attrLevel === 3
                        ? attrLevel
                        : 2) as 1 | 2 | 3;
                    const id = el.id;
                    if (!id) return null;
                    const { text, html } = buildSafeTocLabel(el);
                    if (!text) return null;
                    return { id, level, text, html };
                })
                .filter((item): item is Omit<TocHeading, 'depth'> => item !== null);

            if (raw.length === 0) {
                setHeadings([]);
                setActiveId('');
                return;
            }

            const minLevel = Math.min(...raw.map((h) => h.level));
            const normalized: TocHeading[] = raw.map((h) => ({
                ...h,
                depth: Math.min(2, Math.max(0, h.level - minLevel)) as 0 | 1 | 2,
            }));

            setHeadings(normalized);

            // Honor deep-linked URL hash if present
            const hashId = decodeURIComponent(window.location.hash.replace(/^#/, ''));
            const matchedHash = hashId && normalized.some((h) => h.id === hashId);

            if (matchedHash) {
                setActiveId(hashId);
                requestAnimationFrame(() => {
                    const target = document.getElementById(hashId);
                    if (target) {
                        const topOffset = window.innerWidth < 768 ? 88 : 104;
                        const y = target.getBoundingClientRect().top + window.scrollY - topOffset;
                        window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
                    }
                });
            } else {
                setActiveId(normalized[0].id);
            }
        };

        extract();
    }, [contentRef, topicKey]);

    // High-precision rAF scroll-spy + reading progress tracker
    useEffect(() => {
        if (headings.length === 0) {
            setReadProgress(0);
            return;
        }

        let rafId: number | null = null;

        const updateOnScroll = () => {
            rafId = null;

            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0
                ? Math.round(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)))
                : 0;
            setReadProgress((prev) => (prev === pct ? prev : pct));

            // Keep click-selected heading locked briefly while smooth-scrolling
            if (performance.now() < clickLockUntilRef.current) {
                return;
            }

            const currentHeadings = headingsRef.current;
            if (currentHeadings.length === 0) return;

            // If reached the very bottom of the page, highlight the last heading
            if (scrollTop > 80 && docHeight > 0 && scrollTop >= docHeight - 28) {
                const lastId = currentHeadings[currentHeadings.length - 1].id;
                setActiveId((prev) => (prev === lastId ? prev : lastId));
                return;
            }

            const activationLine = window.innerWidth < 768 ? 116 : 140;
            let nextActive = currentHeadings[0].id;

            for (let i = 0; i < currentHeadings.length; i++) {
                const el = document.getElementById(currentHeadings[i].id);
                if (!el) continue;
                const top = el.getBoundingClientRect().top;
                if (top <= activationLine) {
                    nextActive = currentHeadings[i].id;
                } else {
                    break;
                }
            }

            setActiveId((prev) => (prev === nextActive ? prev : nextActive));
        };

        const scheduleUpdate = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(updateOnScroll);
            }
        };

        const releaseLock = () => {
            clickLockUntilRef.current = 0;
        };

        // Initial calculation
        scheduleUpdate();

        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate, { passive: true });
        window.addEventListener('wheel', releaseLock, { passive: true });
        window.addEventListener('touchstart', releaseLock, { passive: true });

        return () => {
            if (rafId !== null) window.cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', scheduleUpdate);
            window.removeEventListener('resize', scheduleUpdate);
            window.removeEventListener('wheel', releaseLock);
            window.removeEventListener('touchstart', releaseLock);
        };
    }, [headings]);

    const scrollToHeading = useCallback((id: string) => {
        const el = document.getElementById(id);
        if (!el) return;

        setActiveId(id);
        clickLockUntilRef.current = performance.now() + 800;

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const topOffset = window.innerWidth < 768 ? 88 : 104;
        const targetY = el.getBoundingClientRect().top + window.scrollY - topOffset;

        window.scrollTo({
            top: Math.max(0, targetY),
            behavior: prefersReduced ? 'auto' : 'smooth',
        });

        try {
            window.history.replaceState(null, '', `#${id}`);
        } catch {
            // Ignore history restrictions in sandboxed environments
        }
    }, []);

    const activeHeading = useMemo(
        () => headings.find((h) => h.id === activeId) ?? headings[0] ?? null,
        [headings, activeId]
    );

    return {
        headings,
        activeId,
        activeHeading,
        readProgress,
        scrollToHeading,
    };
}
