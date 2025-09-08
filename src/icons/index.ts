import { type FC, type SVGProps } from 'react';

// Dynamically import all SVG files from all subdirectories
const allSvgModules = import.meta.glob<{ default: FC<SVGProps<SVGSVGElement>> }>('./**/*.svg', { eager: true, import: 'default' });

// Extract collection names dynamically from file paths
const getCollectionFromPath = (path: string): string => {
  const pathParts = path.split('/');
  // Find the directory name (should be between './' and the filename)
  if (pathParts.length >= 3) {
    return pathParts[1]; // e.g., './essential/icon.svg' -> 'essential'
  }
  return 'uncategorized';
};

// Group SVG modules by collection dynamically
const svgModules: Record<string, Record<string, FC<SVGProps<SVGSVGElement>>>> = {};

Object.entries(allSvgModules).forEach(([path, component]) => {
  const collection = getCollectionFromPath(path);
  
  // Skip .gitkeep files and other non-SVG files
  if (!path.endsWith('.svg')) return;
  
  if (!svgModules[collection]) {
    svgModules[collection] = {};
  }
  
  svgModules[collection][path] = component;
});

// Generate display names for collections
const generateDisplayName = (collectionId: string): string => {
  const displayNameMap: Record<string, string> = {
    essential: 'Essential Icons',
    arrows: 'Arrows & Navigation',
    interface: 'Interface Elements',
    social: 'Social Media',
    devices: 'Devices & Hardware',
    business: 'Business & Finance',
    communication: 'Communication',
    illustrations: 'Illustrations',
  };
  
  // Return mapped name or generate from ID
  return displayNameMap[collectionId] || 
         collectionId.charAt(0).toUpperCase() + 
         collectionId.slice(1).replace(/[-_]/g, ' ');
};

// Function to get all available collections with their metadata, sorted alphabetically
export const getAvailableCollections = () => {
  return Object.keys(svgModules)
    .filter(collection => Object.keys(svgModules[collection]).length > 0) // Only include collections with icons
    .map(id => ({
      id,
      name: generateDisplayName(id),
      count: getCollectionCount(id)
    }))
    .sort((a, b) => a.name.localeCompare(b.name)); // Sort alphabetically by display name
};

// Create the icons object dynamically from all collections
export const icons = Object.fromEntries(
  Object.entries(svgModules).flatMap(([collection, modules]) =>
    Object.entries(modules).map(([path, component]) => {
      const filename = path.split('/').pop()!;
      const name = filename
        .replace(/\.svg$/, '')
        .split('-')
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
      return [name, component];
    })
  )
);

// Function to get icons for a specific collection
export const getIconsByCollection = (collection: string): Record<string, FC<SVGProps<SVGSVGElement>>> => {
  const modules = svgModules[collection] || {};
  return Object.fromEntries(
    Object.entries(modules).map(([path, component]) => {
      const filename = path.split('/').pop()!;
      const name = filename
        .replace(/\.svg$/, '')
        .split('-')
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
      return [name, component];
    })
  );
};

// Function to get icon count for a collection
export const getCollectionCount = (collection: string): number => {
  const collectionModules = svgModules[collection] || {};
  return Object.keys(collectionModules).length;
};

export type IconName = keyof typeof icons;
export type IconComponent = FC<SVGProps<SVGSVGElement>>;