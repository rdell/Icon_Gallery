import React, { useMemo } from 'react';
import { iconService } from '../services/iconService';

interface DynamicIconProps {
  svgString: string;
  width: number;
  height: number;
  color?: string;
  className?: string;
}

/**
 * DynamicIcon Component
 *
 * Renders an SVG string with optional color and size modifications.
 * Uses dangerouslySetInnerHTML to render the SVG content.
 */
export const DynamicIcon: React.FC<DynamicIconProps> = ({
  svgString,
  width,
  height,
  color,
  className
}) => {
  const processedSvg = useMemo(() => {
    if (!svgString) return '';

    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const svg = doc.documentElement;

    // Apply dimensions
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));

    // Apply color to all path elements if provided
    if (color) {
      const paths = svg.querySelectorAll('path');
      paths.forEach(path => {
        path.setAttribute('fill', color);
      });
    }

    return new XMLSerializer().serializeToString(svg);
  }, [svgString, width, height, color]);

  if (!processedSvg) return null;

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: processedSvg }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 0
      }}
    />
  );
};

interface IconPlaceholderProps {
  width: number;
  height: number;
  isDark?: boolean;
}

/**
 * IconPlaceholder Component
 *
 * Shows a loading placeholder while an icon is being fetched.
 */
export const IconPlaceholder: React.FC<IconPlaceholderProps> = ({
  width,
  height,
  isDark = false
}) => (
  <div
    className={`animate-pulse rounded ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}
    style={{ width, height }}
  />
);
