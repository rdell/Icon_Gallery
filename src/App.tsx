import React, {
    useState,
    useCallback,
    useMemo,
    useEffect
} from 'react';
import { createRoot } from 'react-dom/client';
import {
    icons,
    type IconComponent,
    getIconsByCollection,
    getAvailableCollections
} from './icons';
import {
    Lightbox
} from './components/Lightbox';
import { BrowserRouter } from 'react-router-dom';

const ICON_SIZES = [24, 32, 48, 56, 64, 72, 96, 128] as const;
type IconSize = typeof ICON_SIZES[number];

function App() {
    const [searchTerm, setSearchTerm] = useState('');
    const [copiedIcon, setCopiedIcon] = useState<string | null>(null);
    const [selectedCollection, setSelectedCollection] = useState<string>('');
    const [isDark, setIsDark] = useState(() => {
        if (typeof window !== 'undefined') {
            const storedTheme = localStorage.getItem('theme');
            return storedTheme === 'dark';
        }
        return false;
    });
    const [iconColor, setIconColor] = useState(() => isDark ? '#ffffff' : '#000000');
    const [previousColor, setPreviousColor] = useState(() => isDark ? '#ffffff' : '#000000');
    const [isCustomColor, setIsCustomColor] = useState(false);
    const [iconSize, setIconSize] = useState<IconSize>(24);

    // Animation states
    const [appLoaded, setAppLoaded] = useState(false);
    const [contentKey, setContentKey] = useState(0);

    // Lightbox state
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxIcon, setLightboxIcon] = useState<{
        name: string;
        component: IconComponent;
    } | null>(null);

    // Sidebar for desktop, drawer for mobile
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [showScrollTop, setShowScrollTop] = useState(false); // 👈 NEW

    // Get available collections dynamically
    const [availableCollections, setAvailableCollections] = useState<ReturnType<typeof getAvailableCollections>>([]);
    const [isCollectionsLoading, setIsCollectionsLoading] = useState(true);

    // Filter collections to only show those with files
    const collectionsWithFiles = useMemo(() => {
        return availableCollections.filter(collection => collection.count > 0);
    }, [availableCollections]);

    // Load collections on mount
    useEffect(() => {
        setIsCollectionsLoading(true);
        setTimeout(() => {
            const collections = getAvailableCollections();
            setAvailableCollections(collections);
            setIsCollectionsLoading(false);
        }, 0);
    }, []);

    // Set default selected collection to the first available collection with files
    useEffect(() => {
        if (!selectedCollection && collectionsWithFiles.length > 0) {
            setSelectedCollection(collectionsWithFiles[0].id);
        }
    }, [selectedCollection, collectionsWithFiles]);

    // App fade-in on load
    useEffect(() => {
        const timer = setTimeout(() => {
            setAppLoaded(true);
        }, 150);
        return () => clearTimeout(timer);
    }, []);

    // Handle collection change with content fade
    const handleCollectionChange = useCallback((collectionId: string) => {
        if (collectionId !== selectedCollection) {
            setSelectedCollection(collectionId);
            setContentKey(prev => prev + 1);
        }
    }, [selectedCollection]);

    const handleSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setIconSize(parseInt(e.target.value) as IconSize);
    };

    useEffect(() => {
        if (!isCustomColor) {
            setIconColor(isDark ? '#ffffff' : '#000000');
            setPreviousColor(isDark ? '#ffffff' : '#000000');
        }
    }, [isDark, isCustomColor]);

    const easeInOutQuad = (t: number) => {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    };

    const scrollToTop = () => {
        const startPosition = window.scrollY;
        const startTime = performance.now();
        const duration = 1000; // Adjust duration for slower/faster scroll (ms)

        const animateScroll = (currentTime: number) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1); // Clamp to 1
            const easedProgress = easeInOutQuad(progress);

            window.scrollTo(0, startPosition * (1 - easedProgress));

            if (progress < 1) {
                requestAnimationFrame(animateScroll);
            }
        };

        requestAnimationFrame(animateScroll);
    };

    useEffect(() => {
        const handleScroll = () => {
            if (window.pageYOffset > 400) {
                setShowScrollTop(true);
            } else {
                setShowScrollTop(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    // END New Scroll to Top

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }, [isDark]);

    useEffect(() => {
        if (iconColor.match(/^#[0-9A-Fa-f]{6}$/)) {
            document.documentElement.style.setProperty('--icon-color', iconColor);
        }
    }, [iconColor]);

    // Icon loading state
    const [currentIcons, setCurrentIcons] = useState<Record<string, IconComponent>>({});
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (selectedCollection) {
            setCurrentIcons({});
            setIsLoading(true);
            setTimeout(() => {
                const icons = getIconsByCollection(selectedCollection);
                setCurrentIcons(icons);
                setIsLoading(false);
            }, 0);
        }
    }, [selectedCollection]);

    const filteredIcons = useMemo(() => {
        const iconsEntries = Object.entries(currentIcons);
        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            return iconsEntries.filter(([name]) =>
                name.toLowerCase().includes(lowerSearch)
            );
        }
        return iconsEntries;
    }, [searchTerm, currentIcons]);

    const copyToClipboard = useCallback(async (name: string, Icon: IconComponent) => {
        const div = document.createElement('div');
        div.style.position = 'absolute';
        div.style.left = '-9999px';
        document.body.appendChild(div);

        //const ReactDOMRoot = await import('react-dom/client');
        const root = createRoot(div);
        root.render(<Icon width={iconSize} height={iconSize} />);

        await new Promise(resolve => setTimeout(resolve, 0));

        const svg = div.querySelector('svg');
        if (svg) {
            const paths = svg.querySelectorAll('path');
            paths.forEach(path => {
                path.setAttribute('fill', iconColor);
            });
            await navigator.clipboard.writeText(svg.outerHTML);
            setCopiedIcon(name);
            setTimeout(() => setCopiedIcon(null), 2000);
        }

        root.unmount();
        document.body.removeChild(div);
    }, [iconColor, iconSize]);

    const downloadSvg = useCallback(async (name: string, Icon: IconComponent) => {
        const div = document.createElement('div');
        div.style.position = 'absolute';
        div.style.left = '-9999px';
        document.body.appendChild(div);

        //const ReactDOMRoot = await import('react-dom/client');
        const root = createRoot(div);
        root.render(<Icon width={iconSize} height={iconSize} />);

        await new Promise(resolve => setTimeout(resolve, 0));

        const svg = div.querySelector('svg');
        if (svg) {
            const paths = svg.querySelectorAll('path');
            paths.forEach(path => {
                path.setAttribute('fill', iconColor);
            });
            const blob = new Blob([svg.outerHTML], { type: 'image/svg+xml' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${name}.svg`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }

        root.unmount();
        document.body.removeChild(div);
    }, [iconColor, iconSize]);

    const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value;

        if (!value.startsWith('#')) {
            value = '#' + value;
        }

        if (value === '#') {
            setIconColor('#');
            return;
        }

        const hexValue = value.replace('#', '');
        if (/^[0-9A-Fa-f]*$/.test(hexValue)) {
            setIconColor(value);
            if (value.length === 7) {
                setIsCustomColor(true);
            }
        }
    };

    const handleColorFocus = () => {
        setPreviousColor(iconColor);
        setIconColor('#');
    };

    const handleColorBlur = () => {
        if (!iconColor || iconColor === '#') {
            setIconColor(previousColor);
        } else if (!iconColor.match(/^#[0-9A-Fa-f]{6}$/)) {
            setIconColor(previousColor);
        }
    };

    const handleThemeToggle = () => {
        setIsDark(!isDark);
        if (iconColor === '#ffffff' || iconColor === '#000000') {
            setIsCustomColor(false);
        }
    };

    const openLightbox = useCallback((name: string, Icon: IconComponent) => {
        setLightboxIcon({ name, component: Icon });
        setLightboxOpen(true);
    }, []);

    const closeLightbox = useCallback(() => {
        setLightboxOpen(false);
        setLightboxIcon(null);
    }, []);

    const handleLightboxCopy = useCallback(() => {
        if (lightboxIcon) {
            copyToClipboard(lightboxIcon.name, lightboxIcon.component);
        }
    }, [lightboxIcon, copyToClipboard]);

    const handleLightboxDownload = useCallback(() => {
        if (lightboxIcon) {
            downloadSvg(lightboxIcon.name, lightboxIcon.component);
        }
    }, [lightboxIcon, downloadSvg]);

    // Loading spinner component (TailwindCSS-based, material-inspired circular progress)
    const LoadingSpinner = () => (
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-teal-500"></div>
    );

    if (isCollectionsLoading) {
        return (
            <div className={`min-h-screen flex justify-center items-center transition-colors duration-700 ${isDark
                    ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
                    : 'bg-gradient-to-br from-gray-100 via-gray-50 to-gray-200'
                }`}>
                <LoadingSpinner />
            </div>
        );
    }

    return (
        //<BrowserRouter basename="/Icon-Gallery">
        <BrowserRouter>
            {/* App.tsx - Corrected */}
            <div className={`min-h-screen flex transition-colors duration-700 ${isDark
                    ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white'
                    : 'bg-gradient-to-br from-gray-100 via-gray-50 to-gray-200 text-gray-900'
                }`}>

                {/* Sidebar for desktop, drawer for mobile */}
                <div
                    className={`sidebar w-80 flex-shrink-0 ${appLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
                        } hidden lg:block`}
                    style={{
                        animation: appLoaded ? 'slideInLeft 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards' : 'none',
                        animationDelay: '0.2s'
                    }}
                >
                    <div className="p-8">
                        <div className="mb-10" style={{ marginTop: '1rem' }}>
                            <h2 className="text-xl font-bold mb-6 gradient-text">Collections</h2>
                            <div className="space-y-2">
                                {collectionsWithFiles.map((collection, index) => (
                                    <button
                                        key={collection.id}
                                        onClick={() => handleCollectionChange(collection.id)}
                                        className={`collection-btn focus-ring ${selectedCollection === collection.id ? 'active' : ''
                                            }`}
                                        style={{
                                            animationDelay: `${0.4 + index * 0.1}s`,
                                            animation: appLoaded ? 'fadeInScale 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards' : 'none'
                                        }}
                                    >
                                        <div className="flex items-center justify-between" style={{ gap: '0.5rem' }}>
                                            <span className="text-sm font-medium">{collection.name}</span>
                                            <span style={{ minWidth: '24px' }} className={`icon-count text-xs px-2 py-1 rounded-full ${selectedCollection === collection.id
                                                    ? 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300'
                                                    : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                                                }`}>
                                                {collection.count}
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile sidebar drawer */}
                {sidebarOpen && (
                    <div className="fixed inset-0 z-40 bg-black/60 flex lg:hidden" onClick={() => setSidebarOpen(false)}>
                        <div
                            className="bg-white dark:bg-gray-900 w-72 h-full p-8 overflow-y-auto"
                            onClick={e => e.stopPropagation()}
                            style={{
                                boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
                                animation: 'slideInLeft 0.3s cubic-bezier(0.4,0,0.2,1)'
                            }}
                        >
                            <div className="mb-10" style={{ marginTop: '2rem' }}>
                                <h2 className="text-xl font-bold mb-6 gradient-text">Collections</h2>
                                <div className="space-y-2">
                                    {collectionsWithFiles.map((collection) => (
                                        <button
                                            key={collection.id}
                                            onClick={() => {
                                                handleCollectionChange(collection.id);
                                                setSidebarOpen(false);
                                            }}
                                            className={`collection-btn focus-ring ${selectedCollection === collection.id ? 'active' : ''
                                                }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium">{collection.name}</span>
                                                <span className={`icon-count text-xs px-2 py-1 rounded-full ${selectedCollection === collection.id
                                                        ? 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300'
                                                        : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                                                    }`}>
                                                    {collection.count}
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Main Content */} {/* App.tsx - Corrected */}
                <div
                    className={`flex-1 p-8 overflow-auto transition-all duration-600 ease-out ${appLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                        }`}
                >
                    <div
                        key={contentKey}
                        className={`max-w-[2000px] mx-auto transition-all duration-600 ease-out ${appLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                            }`}
                        style={{ animationDelay: '0.3s' }}
                    >
                        {/* Header */}
                        <div className="mb-6" style={{ marginTop: '0rem' }}>
                            {/* Header row: hamburger, title, theme toggle */}
                            <div className="flex justify-between items-center mb-4">
                                {/* Left side: hamburger and (on desktop/tablet) title */}
                                <div className="flex items-center gap-4 flex-1">
                                    {/* Hamburger menu for mobile */}
                                    <button
                                        className="lg:hidden theme-toggle focus-ring flex items-center justify-center"
                                        title="Open collections menu"
                                        aria-label="Open collections menu"
                                        onClick={() => setSidebarOpen(true)}
                                        style={{ height: '48px', width: '48px' }}
                                    >
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="4" y1="7" x2="20" y2="7" />
                                            <line x1="4" y1="12" x2="20" y2="12" />
                                            <line x1="4" y1="17" x2="20" y2="17" />
                                        </svg>
                                    </button>
                                    {/* Title: visible on desktop and tablet, hidden only on mobile */}
                                    <h1 className="hidden sm:flex text-5xl font-extrabold mb-3 gradient-text leading-tight items-center" style={{ paddingTop: '0.875rem' }}>
                                        Material Design Icon Gallery
                                    </h1>
                                </div>
                                <button
                                    onClick={handleThemeToggle}
                                    className="theme-toggle focus-ring flex items-center justify-center"
                                    title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                                    style={{ height: '48px', width: '48px' }}
                                >
                                    {isDark ? (
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="5" />
                                            <line x1="12" y1="1" x2="12" y2="3" />
                                            <line x1="12" y1="21" x2="12" y2="23" />
                                            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                                            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                                            <line x1="1" y1="12" x2="3" y2="12" />
                                            <line x1="21" y1="12" x2="23" y2="12" />
                                            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                                            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                                        </svg>
                                    ) : (
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            {/* Mobile: Title below icons, only on small screens */}
                            <h1 className="sm:hidden text-5xl font-bold mb-3 gradient-text leading-tight flex items-center justify-center" style={{ paddingTop: 0 }}>
                                Icon Gallery
                            </h1>

                            {/* Controls section */}
                            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-4">
                                <div className="flex flex-col sm:flex-row gap-6">
                                    <div className="flex flex-col">
                                        <label htmlFor="size-select" className={`text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                            Icon Size
                                        </label>
                                        <select
                                            id="size-select"
                                            value={iconSize}
                                            onChange={handleSizeChange}
                                            className={`px-4 py-3 rounded-xl text-sm font-medium appearance-none focus-ring transition-all duration-200 ${isDark
                                                    ? 'bg-gray-800/80 text-white border-gray-600 backdrop-blur-sm'
                                                    : 'bg-white/80 text-gray-900 border-gray-200 backdrop-blur-sm'
                                                } border`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='${isDark ? '%23ffffff' : '%23000000'
                                                    }' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                                                backgroundPosition: 'right 1rem center',
                                                backgroundRepeat: 'no-repeat',
                                                backgroundSize: '1.5em 1.5em',
                                                paddingRight: '3rem',
                                                minWidth: '120px'
                                            }}
                                        >
                                            {ICON_SIZES.map(size => (
                                                <option key={size} value={size}>{size}px</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="flex flex-col">
                                        <label htmlFor="color-input" className={`text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                            Icon Color
                                        </label>
                                        <div className="flex items-center gap-3">
                                            <div className="relative">
                                                <span style={{ zIndex: 999 }} className={`absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-800'
                                                    }`}>
                                                    #
                                                </span>
                                                <input
                                                    id="color-input"
                                                    type="text"
                                                    value={iconColor.slice(1)}
                                                    onChange={handleColorChange}
                                                    onFocus={handleColorFocus}
                                                    onBlur={handleColorBlur}
                                                    placeholder="000000"
                                                    className={`w-32 pl-8 pr-4 py-3 rounded-xl text-sm font-medium focus-ring transition-all duration-200 ${isDark
                                                            ? 'bg-gray-800/80 text-white placeholder-gray-400 backdrop-blur-sm'
                                                            : 'bg-white/80 text-gray-900 placeholder-gray-500 backdrop-blur-sm'
                                                        }`}
                                                    style={{
                                                        border: isDark ? '1px solid rgba(75, 85, 99, 0.5)' : '1px solid rgba(209, 213, 219, 0.5)'
                                                    }}
                                                />
                                            </div>
                                            <div
                                                className="w-12 h-12 rounded-xl border-2 shadow-sm transition-all duration-200 hover:scale-110"
                                                style={{
                                                    backgroundColor: iconColor.match(/^#[0-9A-Fa-f]{6}$/) ? iconColor : previousColor,
                                                    borderColor: isDark ? 'rgba(75, 85, 99, 0.5)' : 'rgba(209, 213, 219, 0.5)'
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Search */}
                        <div className="relative mb-6">
                            <div id="iconSearch" className="relative">
                                <svg style={{ zIndex: 999 }} className={`absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 $`} width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19.175 20.6501L13.225 14.7251C12.7417 15.1251 12.1667 15.4418 11.5 15.6751C10.8334 15.9084 10.125 16.0251 9.37505 16.0251C7.49172 16.0251 5.90422 15.3751 4.61255 14.0751C3.32088 12.7751 2.67505 11.2084 2.67505 9.3751C2.67505 7.54176 3.32505 5.9751 4.62505 4.6751C5.92505 3.3751 7.49171 2.7251 9.32505 2.7251C11.175 2.7251 12.7417 3.3751 14.025 4.6751C15.3084 5.9751 15.95 7.54176 15.95 9.3751C15.95 10.1084 15.8417 10.8001 15.625 11.4501C15.4084 12.1001 15.0834 12.7168 14.65 13.3001L20.625 19.2251C20.8251 19.4251 20.925 19.6626 20.925 19.9376C20.925 20.2126 20.8167 20.4501 20.6 20.6501C20.4 20.8501 20.1584 20.9501 19.875 20.9501C19.5917 20.9501 19.3584 20.8501 19.175 20.6501ZM9.35005 14.0251C10.6334 14.0251 11.725 13.5709 12.625 12.6626C13.525 11.7543 13.975 10.6584 13.975 9.3751C13.975 8.09176 13.525 6.99593 12.625 6.0876C11.725 5.17926 10.6334 4.7251 9.35005 4.7251C8.03338 4.7251 6.92088 5.17926 6.01255 6.0876C5.10422 6.99593 4.65005 8.09176 4.65005 9.3751C4.65005 10.6584 5.10422 11.7543 6.01255 12.6626C6.92088 13.5709 8.03338 14.0251 9.35005 14.0251Z" fill={isDark ? '#ffffff' : '#707070'}></path></svg>
                                <input
                                    type="text"
                                    placeholder="Search icons..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="search-input pl-14 focus-ring"
                                />
                            </div>
                        </div>

                        {/* Icon Grid */}
                        {selectedCollection ? (
                            isLoading ? (
                                <div className="flex justify-center items-center py-20">
                                    <LoadingSpinner />
                                </div>
                            ) : filteredIcons.length === 0 ? (
                                <div className="text-center py-20">
                                    <div className="animate-pulse-slow mb-6">
                                        <svg className={`w-16 h-16 mx-auto ${isDark ? 'text-gray-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                    </div>
                                    <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                        No icons found
                                    </h3>
                                    <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                        No icons match "{searchTerm}". Try a different search term.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
                                    {filteredIcons.map(([name, Icon], index) => (
                                        <div
                                            key={name}
                                            className="icon-card focus-ring"
                                            style={{
                                                animationDelay: `${index * 50}ms`,
                                                animation: 'fadeInUp 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards'
                                            }}
                                            onClick={() => openLightbox(name, Icon)}
                                            tabIndex={0}
                                            role="button"
                                            aria-label={`View ${name} icon`}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    openLightbox(name, Icon);
                                                }
                                            }}
                                        >
                                            <div
                                                className="flex items-center justify-center mb-6 icon-gallery"
                                                style={{
                                                    width: `${iconSize}px`,
                                                    height: `${iconSize}px`,
                                                }}
                                            >
                                                <Icon width={iconSize} height={iconSize} />
                                            </div>
                                            <p className={`text-sm text-center mb-6 font-medium leading-relaxed break-words ${isDark ? 'text-gray-200' : 'text-gray-700'
                                                }`}>
                                                {name}
                                            </p>
                                            <div className="flex gap-3 mt-auto">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        copyToClipboard(name, Icon);
                                                    }}
                                                    className="action-btn focus-ring"
                                                    title="Copy SVG"
                                                    aria-label={`Copy ${name} SVG`}
                                                >
                                                    {copiedIcon === name ? (
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
                                                            <polyline points="20 6 9 17 4 12" />
                                                        </svg>
                                                    ) : (
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                                        </svg>
                                                    )}
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        downloadSvg(name, Icon);
                                                    }}
                                                    className="action-btn focus-ring"
                                                    title="Download SVG"
                                                    aria-label={`Download ${name} SVG`}
                                                >
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                                        <polyline points="7 10 12 15 17 10" />
                                                        <line x1="12" y1="15" x2="12" y2="3" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )
                        ) : collectionsWithFiles.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="animate-bounce-subtle mb-6">
                                    <svg className={`w-16 h-16 mx-auto ${isDark ? 'text-gray-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 0 1 2 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                </div>
                                <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                    No collections found
                                </h3>
                                <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                    Add some SVG files to the icon directories to get started.
                                </p>
                            </div>
                        ) : null}

                    </div>
                </div>

                {/* Scroll to Top Button */}
                {showScrollTop && (
                    <button
                        onClick={scrollToTop}
                        className="scroll-top focus-ring"
                        aria-label="Scroll to top"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                            <path d="m18 15-6-6-6 6" />
                        </svg>
                    </button>
                )}
                {/* END Scroll to Top Button */}


                {/* Lightbox */}
                {lightboxIcon && (
                    <Lightbox
                        isOpen={lightboxOpen}
                        onClose={closeLightbox}
                        iconName={lightboxIcon.name}
                        IconComponent={lightboxIcon.component}
                        iconColor={iconColor}
                        iconSize={iconSize}
                        isDark={isDark}
                        onCopy={handleLightboxCopy}
                        onDownload={handleLightboxDownload}
                        copiedIcon={copiedIcon}
                    />
                )}
            </div>
        </BrowserRouter>
    );

}

export default App;
