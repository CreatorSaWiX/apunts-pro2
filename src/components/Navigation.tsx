import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { useSubjectStore } from '../stores/useSubjectStore';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home, LogIn, Settings } from 'lucide-react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import NavigationPill from './ui/NavigationPill';
import { resolveMediaUrl } from '../lib/mediaUtils';

const LazyNavigationMenu = lazy(() => import('./NavigationMenu'));

// --- Helper Components for Awwwards-grade Navigation ---

const TooltipItem = ({ children, text, disabled = false, tooltipPosition = "bottom" }: { children: React.ReactNode, text?: string, disabled?: boolean, tooltipPosition?: "top" | "bottom" }) => {
    const [isHovered, setIsHovered] = useState(false);

    const tooltipYOffset = tooltipPosition === "bottom" ? 10 : -10;
    const tooltipPositionClass = tooltipPosition === "bottom"
        ? "top-[calc(100%+8px)]"
        : "bottom-[calc(100%+8px)]";

    return (
        <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="relative flex items-center justify-center z-10"
        >
            {children}
            <AnimatePresence>
                {text && !disabled && isHovered && (
                    <motion.div
                        initial={{ opacity: 0, y: tooltipYOffset, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: tooltipYOffset, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        className={`absolute ${tooltipPositionClass} left-1/2 -translate-x-1/2 px-2.5 py-1.5 bg-[#0F172A]/90 backdrop-blur-md text-slate-200 text-xs font-semibold rounded-lg whitespace-nowrap shadow-[0_10px_30px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.1)] border border-white/10 z-[100] pointer-events-none`}
                    >
                        {text}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const NavLinkItem = ({ to, icon: Icon, children, label, tooltip, isActive, text, className }: { to: string, icon?: React.ComponentType<{ size?: number; className?: string }>, children?: React.ReactNode, label: string, tooltip?: string, isActive: boolean, text?: string, className?: string }) => {
    return (
        <TooltipItem text={tooltip || label}>
            <Link
                to={to}
                className={`group relative flex items-center justify-center rounded-full transition duration-300 ${isActive ? 'text-white' : 'text-slate-400 hover:text-white'} ${className || 'h-11 md:w-10 md:h-10'} ${!className ? (isActive ? 'w-auto px-3 md:px-0 md:w-10' : 'w-10 md:w-10') : ''}`}
            >
                {isActive && (
                    <motion.div
                        layoutId="main-nav-active"
                        className="absolute inset-0 bg-white/[0.12] border border-white/[0.15] rounded-full z-[-1] shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_0_20px_rgba(255,255,255,0.1),0_0_8px_rgba(255,255,255,0.05)]"
                        initial={false}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    >
                        <div className="absolute inset-x-2 -bottom-px h-px bg-gradient-to-r from-transparent via-white/50 to-transparent blur-[1px]" />
                    </motion.div>
                )}
                <motion.div
                    whileHover={{ scale: 1.15, rotate: Icon === Settings ? 45 : 0 }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                    className="flex items-center justify-center"
                >
                    {Icon ? <Icon size={isActive ? 20 : 22} className={`transition duration-500 md:w-5 md:h-5 ${isActive ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]' : 'group-hover:text-slate-200'}`} /> : children}

                    <AnimatePresence mode="popLayout">
                        {isActive && !text && Icon && (
                            <motion.span
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                className="text-[12px] font-bold tracking-wide whitespace-nowrap overflow-hidden md:hidden shrink-0 block ml-1.5"
                            >
                                {label}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </motion.div>
                {text && <span className="text-[13px] font-bold tracking-wide hidden md:inline ml-2">{text}</span>}
            </Link>
        </TooltipItem>
    );
};

const Navigation: React.FC = () => {
    const { subject, theme } = useSubjectStore();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const location = useLocation();
    const { user, isLoading } = useAuth();
    const { t } = useTranslation();

    useEffect(() => {
        if (!user) {
            setUnreadCount(0);
            return;
        }
        let isMounted = true;
        let unsubscribe = () => { };

        // Import Firestore dynamically to avoid blocking the main bundle FCP
        Promise.all([
            import('firebase/firestore'),
            import('../lib/firebase')
        ]).then(([{ collection, query, where, onSnapshot }, { db }]) => {
            if (!isMounted) return;

            const q = query(
                collection(db, 'messages'),
                where('receiverId', '==', user.id),
                where('read', '==', false)
            );

            unsubscribe = onSnapshot(q, (snapshot) => {
                setUnreadCount(snapshot.size);
            });
        }).catch(err => console.error("Failed to load firestore in navigation", err));

        return () => {
            isMounted = false;
            unsubscribe();
        };
    }, [user]);

    // Mobile Navbar states
    const [isMobile, setIsMobile] = useState(() => {
        if (typeof window === 'undefined') return false;
        const isTouchLandscape = window.matchMedia('(max-height: 600px) and (orientation: landscape)').matches;
        return window.innerWidth < 768 || isTouchLandscape;
    });
    const [isCanvasActive, setIsCanvasActive] = useState(false);
    const navRef = useRef<HTMLDivElement>(null);

    // Desktop left-edge scroll-docking on note reading pages (/tema/:id)
    const isNotePage = /^\/tema\/[^/]+$/.test(location.pathname);
    const [isNoteScrolled, setIsNoteScrolled] = useState(false);
    const [isDesktopExpanded, setIsDesktopExpanded] = useState(false);
    const hoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        const handleResize = () => {
            const isTouchLandscape = window.matchMedia('(max-height: 600px) and (orientation: landscape)').matches;
            setIsMobile(window.innerWidth < 768 || isTouchLandscape);
        };
        handleResize();
        window.addEventListener('resize', handleResize, { passive: true });
        window.addEventListener('orientationchange', handleResize, { passive: true });
        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('orientationchange', handleResize);
        };
    }, []);

    // Track scroll on desktop note pages to tuck pill flush to the left edge
    useEffect(() => {
        if (isMobile || !isNotePage) {
            setIsNoteScrolled(false);
            setIsDesktopExpanded(false);
            return;
        }

        const handleScroll = () => {
            const scrolled = window.scrollY > 40;
            setIsNoteScrolled((prev) => (prev === scrolled ? prev : scrolled));
            if (!scrolled) {
                setIsDesktopExpanded(false);
            }
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isMobile, isNotePage]);

    // Collapse expanded pill on route change or click outside
    useEffect(() => {
        setIsDesktopExpanded(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!isDesktopExpanded || isMobile) return;
        const handleClickOutside = (event: MouseEvent | TouchEvent) => {
            if (navRef.current && !navRef.current.contains(event.target as Node)) {
                setIsDesktopExpanded(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [isDesktopExpanded, isMobile]);

    useEffect(() => {
        return () => {
            if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current);
        };
    }, []);

    useEffect(() => {
        const handleCanvasChange = (e: CustomEvent | Event) => {
            if ('detail' in e) {
                setIsCanvasActive(!!(e as CustomEvent).detail);
            }
        };
        window.addEventListener('apunts_canvas_active', handleCanvasChange as EventListener);
        return () => window.removeEventListener('apunts_canvas_active', handleCanvasChange as EventListener);
    }, []);

    const isDesktopDockActive = !isMobile && isNotePage && isNoteScrolled;
    const isDesktopCollapsed = isDesktopDockActive && !isDesktopExpanded;

    const handleDesktopDockEnter = () => {
        if (!isDesktopDockActive) return;
        if (hoverCloseTimerRef.current) {
            clearTimeout(hoverCloseTimerRef.current);
            hoverCloseTimerRef.current = null;
        }
        setIsDesktopExpanded(true);
    };

    const handleDesktopDockLeave = () => {
        if (!isDesktopDockActive) return;
        if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current);
        hoverCloseTimerRef.current = setTimeout(() => {
            setIsDesktopExpanded(false);
            hoverCloseTimerRef.current = null;
        }, 240);
    };

    const handleDesktopDockBlur = (e: React.FocusEvent<HTMLDivElement>) => {
        if (!isDesktopDockActive) return;
        if (!navRef.current?.contains(e.relatedTarget as Node)) {
            setIsDesktopExpanded(false);
        }
    };

    return (
        <>
            {/* Main Floating Navigation Pill (Bottom on Mobile, Top-Left on Desktop, Left-Edge Docked on Note Scroll) */}
            <div
                ref={navRef}
                onMouseEnter={handleDesktopDockEnter}
                onMouseLeave={handleDesktopDockLeave}
                onFocus={handleDesktopDockEnter}
                onBlur={handleDesktopDockBlur}
                className={`nav-pill-container fixed z-50 transition-[left,padding,transform,opacity] duration-300 ease-out bottom-4 md:bottom-auto md:top-6 left-1/2 -translate-x-1/2 md:translate-x-0 w-auto max-w-[calc(100%-2rem)] md:w-[max-content] md:max-w-none touch-landscape:bottom-4 touch-landscape:top-auto touch-landscape:left-1/2 touch-landscape:-translate-x-1/2 touch-landscape:w-auto touch-landscape:max-w-[calc(100%-2rem)] ${
                    isDesktopDockActive
                        ? isDesktopCollapsed
                            ? 'md:left-0 md:min-h-[48px] md:flex md:items-center'
                            : 'md:left-0 md:pl-4 md:min-h-[48px] md:flex md:items-center'
                        : 'md:left-6'
                } ${isMobile && isCanvasActive ? 'opacity-0 pointer-events-none translate-y-24 !z-0' : ''}`}
            >
                <AnimatePresence mode="wait" initial={false}>
                    {isDesktopCollapsed ? (
                        <motion.button
                            key="desktop-dock-handle"
                            type="button"
                            initial={{ opacity: 0, x: -14 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -12, transition: { duration: 0.11, ease: 'easeIn' } }}
                            transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                            onClick={() => setIsDesktopExpanded(true)}
                            aria-label={t('nav.expandNav', 'Expandir navegació')}
                            title={t('nav.expandNav', 'Expandir navegació')}
                            className="group relative flex items-center gap-1.5 pl-2.5 pr-2 py-3 rounded-r-2xl rounded-l-none bg-[#0B1120]/88 backdrop-blur-[32px] border border-white/[0.14] border-l-0 shadow-[8px_16px_40px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.16)] hover:bg-[#0F172A]/95 hover:border-white/25 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                            style={{
                                WebkitBackdropFilter: 'blur(32px)',
                                WebkitTransform: 'translateZ(0)',
                                transform: 'translateZ(0)',
                            }}
                        >
                            {/* Luminous left-edge subject accent bar */}
                            <span
                                aria-hidden="true"
                                className="absolute left-0 inset-y-2.5 w-[2px] rounded-r-full opacity-75 group-hover:opacity-100 transition-opacity"
                                style={{
                                    background: 'linear-gradient(to bottom, var(--primary, #0ea5e9), var(--accent, #38bdf8))',
                                    boxShadow: '0 0 10px rgba(var(--primary-rgb, 14, 165, 233), 0.75)',
                                }}
                            />
                            <span className="flex flex-col gap-1 items-center justify-center">
                                <span className="w-1 h-1 rounded-full bg-slate-400/80 group-hover:bg-white transition-colors" />
                                <span className="w-1 h-1 rounded-full bg-slate-400/80 group-hover:bg-white transition-colors" />
                                <span className="w-1 h-1 rounded-full bg-slate-400/80 group-hover:bg-white transition-colors" />
                            </span>
                            <ChevronRight
                                size={12}
                                className="text-slate-500 group-hover:text-white group-hover:translate-x-0.5 transition-all duration-200"
                            />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-[#0B1120] shadow-sm animate-pulse" />
                            )}
                        </motion.button>
                    ) : (
                        <motion.div
                            key="full-nav-pill"
                            initial={isDesktopDockActive ? { opacity: 0, x: -18, scale: 0.97 } : false}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -16, scale: 0.97, transition: { duration: 0.12, ease: 'easeIn' } }}
                            transition={{ type: "spring", stiffness: 440, damping: 30 }}
                            className="w-full"
                        >
                            <NavigationPill className="!p-2 md:!p-1.5 touch-landscape:!p-2 !bg-[#0B1120]/85 shadow-[0_30px_60px_rgba(0,0,0,0.8),inset_0_1px_2px_rgba(255,255,255,0.2)] w-auto justify-center gap-2 px-3 md:w-[max-content] md:justify-start md:px-2 md:gap-0 touch-landscape:w-auto touch-landscape:justify-center touch-landscape:px-3 touch-landscape:gap-2">

                                <NavLinkItem
                                    to="/"
                                    icon={Home}
                                    label={t('nav.home', 'Inici')}
                                    isActive={location.pathname === '/'}
                                />
                                <NavLinkItem
                                    to="/settings"
                                    icon={Settings}
                                    label={t('nav.settings', 'Configuració')}
                                    isActive={location.pathname === '/settings'}
                                />

                                <div className="hidden md:block w-px h-5 bg-white/10 mx-1" />

                                {user && (
                                    <NavLinkItem
                                        to="/profile"
                                        label={t('nav.profile', 'El meu perfil')}
                                        isActive={location.pathname === '/profile'}
                                        text={user.username}
                                        className={`h-11 md:h-10 pl-1 md:pl-1.5 transition duration-300 ${location.pathname === '/profile' ? 'w-auto pr-3 md:pr-4' : 'w-10 md:w-auto pr-1 md:pr-4'} flex items-center justify-center shrink-0`}
                                    >
                                        <div className="relative flex items-center justify-center shrink-0">
                                            {user.avatar ? (
                                                <img
                                                    src={resolveMediaUrl(user.avatar) || user.avatar}
                                                    alt={user.username || ''}
                                                    loading="eager"
                                                    className={`rounded-full bg-slate-800 border-2 shadow-sm object-cover transition duration-500 ${location.pathname === '/profile' ? 'w-7 h-7 border-primary shadow-[0_0_10px_rgba(56,189,248,0.5)] md:w-7 md:h-7 md:border-white/20' : 'w-8 h-8 border-white/20 md:w-7 md:h-7'}`}
                                                />
                                            ) : (
                                                <div className={`rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white border-2 transition duration-500 ${location.pathname === '/profile' ? 'w-7 h-7 border-primary' : 'w-8 h-8 border-white/20 md:w-7 md:h-7'}`}>
                                                    {user.username?.[0]?.toUpperCase() || 'U'}
                                                </div>
                                            )}
                                            {unreadCount > 0 && (
                                                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 md:w-3 md:h-3 bg-rose-500 rounded-full border-2 border-[#0F172A] shadow-sm animate-pulse" />
                                            )}
                                        </div>
                                        <AnimatePresence mode="popLayout">
                                            {location.pathname === '/profile' && (
                                                <motion.span
                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.8 }}
                                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                                    className="text-[13px] font-bold tracking-wide whitespace-nowrap overflow-hidden md:hidden ml-1"
                                                >
                                                    {user.username}
                                                </motion.span>
                                            )}
                                        </AnimatePresence>
                                    </NavLinkItem>
                                )}

                                {!user && isLoading && (
                                    <div className="h-11 md:h-10 px-3 md:px-0 md:w-10 items-center justify-center shrink-0 flex">
                                        <div className="w-8 h-8 md:w-7 md:h-7 rounded-full bg-slate-800 animate-pulse border-2 border-white/10" />
                                    </div>
                                )}

                                {!user && !isLoading && (
                                    <NavLinkItem
                                        to="/login"
                                        icon={LogIn}
                                        label={t('nav.loginShort', 'Entra')}
                                        tooltip={t('nav.login', 'Iniciar Sessió')}
                                        isActive={location.pathname === '/login'}
                                    />
                                )}
                            </NavigationPill>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Menu Drawer - Slides from LEFT */}
            <AnimatePresence>
                {isMenuOpen && (
                    <Suspense fallback={null}>
                        <LazyNavigationMenu
                            isMenuOpen={isMenuOpen}
                            setIsMenuOpen={setIsMenuOpen}
                            subject={subject}
                            theme={theme}
                        />
                    </Suspense>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navigation;
