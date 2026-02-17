/**
 * Icon Service
 *
 * Handles fetching and caching of dynamically loaded SVG icons.
 * The service reads a manifest.json file at startup to discover
 * available collections and icons, then fetches individual SVGs
 * on demand with caching.
 */

// Types
export interface IconInfo {
  name: string;
  displayName: string;
}

export interface CollectionInfo {
  id: string;
  name: string;
  count: number;
  icons: IconInfo[];
}

export interface IconManifest {
  version: string;
  generated: string;
  basePath: string;
  collections: CollectionInfo[];
  totalIcons: number;
}

class IconService {
  private manifest: IconManifest | null = null;
  private cache: Map<string, string> = new Map();
  private pendingFetches: Map<string, Promise<string>> = new Map();
  private initPromise: Promise<void> | null = null;

  /**
   * Get the base URL for assets.
   * Handles both development and production (GitHub Pages) environments.
   */
  getBaseUrl(): string {
    // import.meta.env.BASE_URL is set by Vite based on the `base` config
    // For development it's '/', for production with base: './' it's './'
    return import.meta.env.BASE_URL || './';
  }

  /**
   * Initialize the icon service by loading the manifest.
   * This must be called before using other methods.
   * Safe to call multiple times - will only fetch manifest once.
   */
  async initialize(): Promise<void> {
    if (this.manifest) return;

    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this.doInitialize();
    return this.initPromise;
  }

  private async doInitialize(): Promise<void> {
    const baseUrl = this.getBaseUrl();
    const manifestUrl = `${baseUrl}assets/icons/manifest.json`;

    try {
      const response = await fetch(manifestUrl);
      if (!response.ok) {
        throw new Error(`Failed to load icon manifest: ${response.status} ${response.statusText}`);
      }
      this.manifest = await response.json();
    } catch (error) {
      this.initPromise = null;
      throw error;
    }
  }

  /**
   * Check if the service has been initialized.
   */
  isInitialized(): boolean {
    return this.manifest !== null;
  }

  /**
   * Get all available collections from the manifest.
   * Only returns collections that have at least one icon.
   */
  getAvailableCollections(): CollectionInfo[] {
    if (!this.manifest) {
      console.warn('IconService: getAvailableCollections called before initialization');
      return [];
    }
    return this.manifest.collections
      .filter(c => c.count > 0)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Get all icons for a specific collection.
   * Returns an array of IconInfo objects with name and displayName.
   */
  getIconsByCollection(collectionId: string): IconInfo[] {
    if (!this.manifest) {
      console.warn('IconService: getIconsByCollection called before initialization');
      return [];
    }
    const collection = this.manifest.collections.find(c => c.id === collectionId);
    return collection?.icons || [];
  }

  /**
   * Get the count of icons in a collection.
   */
  getCollectionCount(collectionId: string): number {
    if (!this.manifest) return 0;
    const collection = this.manifest.collections.find(c => c.id === collectionId);
    return collection?.count || 0;
  }

  /**
   * Fetch a single SVG icon.
   * Results are cached to avoid redundant network requests.
   * Concurrent requests for the same icon are deduplicated.
   */
  async fetchIcon(collection: string, iconName: string): Promise<string> {
    const cacheKey = `${collection}/${iconName}`;

    // Return cached SVG if available
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    // Deduplicate concurrent requests for the same icon
    if (this.pendingFetches.has(cacheKey)) {
      return this.pendingFetches.get(cacheKey)!;
    }

    const fetchPromise = this.doFetchIcon(collection, iconName, cacheKey);
    this.pendingFetches.set(cacheKey, fetchPromise);

    try {
      const svg = await fetchPromise;
      return svg;
    } finally {
      this.pendingFetches.delete(cacheKey);
    }
  }

  private async doFetchIcon(collection: string, iconName: string, cacheKey: string): Promise<string> {
    const baseUrl = this.getBaseUrl();
    const url = `${baseUrl}assets/icons/${collection}/${iconName}.svg`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch icon: ${url} (${response.status})`);
    }

    const svgString = await response.text();
    this.cache.set(cacheKey, svgString);
    return svgString;
  }

  /**
   * Get the direct URL for an icon.
   * Useful for img tags or direct linking.
   */
  getIconUrl(collection: string, iconName: string): string {
    const baseUrl = this.getBaseUrl();
    return `${baseUrl}assets/icons/${collection}/${iconName}.svg`;
  }

  /**
   * Apply a fill color to an SVG string.
   * Modifies all path elements to use the specified color.
   */
  applyColorToSvg(svgString: string, color: string): string {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const svg = doc.documentElement;

    // Apply color to all path elements
    const paths = svg.querySelectorAll('path');
    paths.forEach(path => {
      path.setAttribute('fill', color);
    });

    return new XMLSerializer().serializeToString(svg);
  }

  /**
   * Apply dimensions to an SVG string.
   */
  applySizeToSvg(svgString: string, width: number, height: number): string {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const svg = doc.documentElement;

    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));

    return new XMLSerializer().serializeToString(svg);
  }

  /**
   * Apply both color and size to an SVG string.
   */
  processSvg(svgString: string, color: string, width: number, height: number): string {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const svg = doc.documentElement;

    // Apply dimensions
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));

    // Apply color to all path elements
    const paths = svg.querySelectorAll('path');
    paths.forEach(path => {
      path.setAttribute('fill', color);
    });

    return new XMLSerializer().serializeToString(svg);
  }

  /**
   * Prefetch multiple icons for a collection.
   * Useful for preloading visible icons.
   */
  async prefetchIcons(collection: string, iconNames: string[]): Promise<void> {
    const BATCH_SIZE = 10;
    for (let i = 0; i < iconNames.length; i += BATCH_SIZE) {
      const batch = iconNames.slice(i, i + BATCH_SIZE);
      await Promise.all(batch.map(name => this.fetchIcon(collection, name)));
    }
  }

  /**
   * Clear the icon cache.
   * Useful if icons have been updated and need to be re-fetched.
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get the total number of icons across all collections.
   */
  getTotalIconCount(): number {
    return this.manifest?.totalIcons || 0;
  }
}

// Export a singleton instance
export const iconService = new IconService();
