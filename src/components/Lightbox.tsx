import React, { useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { DynamicIcon } from './DynamicIcon';

interface LightboxProps {
  isOpen: boolean;
  onClose: () => void;
  iconName: string;
  svgString: string;
  iconColor: string;
  iconSize: number;
  isDark: boolean;
  onCopy: () => void;
  onDownload: () => void;
  copiedIcon: string | null;
  copiedIconName: string;
}

export const Lightbox: React.FC<LightboxProps> = ({
  isOpen,
  onClose,
  iconName,
  svgString,
  iconColor,
  iconSize,
  isDark,
  onCopy,
  onDownload,
  copiedIcon,
  copiedIconName
}) => {
  const handleEscapeKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  const handleBackdropClick = useCallback((event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleEscapeKey]);

  if (!isOpen) return null;

  // Standard lightbox icon size: fit within viewport constraints, max 500px
  const lightboxIconSize = Math.min(
    Math.max(window.innerWidth * 0.6, 200),
    Math.max(window.innerHeight * 0.6, 200),
    500
  );

  const lightboxContent = (
    <div
      className="fixed inset-0 z-50 flex justify-center items-start pt-16"
      style={{
        background: isDark
          ? 'rgba(0, 0, 0, 0.9)'
          : 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(2px) saturate(180%)',
        animation: 'fadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
      onClick={handleBackdropClick}
    >
      <div
        className={`relative max-w-[80vw] max-h-[80vh] rounded-3xl p-6 sm:p-8 lg:p-10 flex flex-col justify-center items-center overflow-x-hidden ${
          isDark
            ? 'bg-gray-900/95 border border-gray-700/50'
            : 'bg-white/95 border border-gray-200/50'
        } shadow-2xl overflow-auto`}
        style={{
          animation: 'fadeIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          backdropFilter: 'blur(20px) saturate(180%)',
          boxShadow: isDark
            ? '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.05)'
            : '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)'
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 sm:top-6 sm:right-6 p-3 rounded-2xl transition-all duration-200 z-10 ${
            isDark
              ? 'hover:bg-gray-800 text-gray-400 hover:text-white bg-gray-800/50'
              : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700 bg-gray-100/50'
          } backdrop-blur-sm`}
          aria-label="Close lightbox"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        {/* Icon display */}
        <div className="flex-1 flex flex-col items-center justify-center text-center min-h-0">
          <div
            className={`inline-flex items-center justify-center mb-6 sm:mb-8 lg:mb-10 rounded-3xl transition-all duration-500 hover:scale-105 ${
              isDark
                ? 'bg-gradient-to-br from-gray-800 to-gray-700 shadow-2xl'
                : 'bg-gradient-to-br from-gray-50 to-gray-100 shadow-2xl'
            }`}
            style={{
              width: `${lightboxIconSize + 60}px`,
              height: `${lightboxIconSize + 60}px`,
              boxShadow: isDark
                ? 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 20px 40px rgba(0, 0, 0, 0.3)'
                : 'inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 20px 40px rgba(0, 0, 0, 0.1)'
            }}
          >
            <div className="icon-gallery animate-float">
              <DynamicIcon
                svgString={svgString}
                width={lightboxIconSize}
                height={lightboxIconSize}
                color={iconColor}
              />
            </div>
          </div>

          <h2 className={`text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4 gradient-text leading-tight break-words max-w-full px-4`}>
            {iconName}
          </h2>

          <p className={`text-base sm:text-lg mb-6 sm:mb-8 lg:mb-10 ${
            isDark ? 'text-gray-400' : 'text-gray-600'
          }`}>
            {iconSize}px • {iconColor}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center mt-auto pt-4">
          <button
            onClick={onCopy}
            className={`flex items-center justify-center gap-3 sm:gap-4 px-6 sm:px-8 lg:px-10 py-4 sm:py-5 rounded-2xl font-semibold text-base sm:text-lg transition-all duration-300 text-white shadow-lg transform hover:scale-105 hover:-translate-y-1 focus-ring`}
            style={{
              backgroundColor: '#013636',
              boxShadow: isDark
                ? '0 10px 25px rgba(1, 54, 54, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                : '0 10px 25px rgba(1, 54, 54, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#014d4d';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#013636';
            }}
          >
            {copiedIcon === copiedIconName ? (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Copy SVG
              </>
            )}
          </button>

          <button
            onClick={onDownload}
            className={`flex items-center justify-center gap-3 sm:gap-4 px-6 sm:px-8 lg:px-10 py-4 sm:py-5 rounded-2xl font-semibold text-base sm:text-lg transition-all duration-300 ${
              isDark
                ? 'bg-gray-700 hover:bg-gray-600 text-white shadow-lg'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-800 shadow-lg'
            } transform hover:scale-105 hover:-translate-y-1 focus-ring`}
            style={{
              boxShadow: isDark
                ? '0 10px 25px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                : '0 10px 25px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );

  return createPortal(lightboxContent, document.body);
};
