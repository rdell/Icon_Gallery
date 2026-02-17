/**
 * Vite Plugin: Icon Manifest Generator
 *
 * Automatically scans public/assets/icons/ directory and generates a manifest.json
 * file listing all collections and icons. Watches for file changes during development
 * and regenerates the manifest automatically.
 *
 * This allows you to simply add/remove SVG files from the icons directory and have
 * the gallery update automatically without running any scripts.
 */

import fs from 'fs';
import path from 'path';
import type { Plugin, ViteDevServer } from 'vite';

interface IconInfo {
  name: string;
  displayName: string;
}

interface CollectionInfo {
  id: string;
  name: string;
  count: number;
  icons: IconInfo[];
}

interface IconManifest {
  version: string;
  generated: string;
  basePath: string;
  collections: CollectionInfo[];
  totalIcons: number;
}

// Prettify collection name (kebab-case/snake_case to Title Case)
function prettifyName(id: string): string {
  return id
    .replace(/[-_]/g, ' ')
    .split(' ')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

// Prettify icon name for display (kebab-case/snake_case to PascalCase)
function prettifyIconName(name: string): string {
  return name
    .split(/[-_]/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function generateManifest(iconsDir: string, manifestPath: string): void {
  // Ensure icons directory exists
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
    console.log(`[icon-manifest] Created icons directory: ${iconsDir}`);
  }

  const collections: CollectionInfo[] = [];
  let totalIcons = 0;

  // Read all entries in icons directory
  const entries = fs.readdirSync(iconsDir, { withFileTypes: true });

  for (const entry of entries) {
    // Skip non-directories and manifest.json
    if (!entry.isDirectory()) continue;

    const collectionId = entry.name;
    const collectionPath = path.join(iconsDir, collectionId);

    // Get all SVG files in collection
    const files = fs.readdirSync(collectionPath)
      .filter(f => f.endsWith('.svg'))
      .sort();

    if (files.length === 0) continue;

    // Build icon list
    const icons: IconInfo[] = files.map(f => {
      const rawName = f.replace(/\.svg$/, '');
      return {
        name: rawName,
        displayName: prettifyIconName(rawName)
      };
    });

    collections.push({
      id: collectionId,
      name: prettifyName(collectionId),
      count: icons.length,
      icons: icons
    });

    totalIcons += icons.length;
  }

  // Sort collections alphabetically by name
  collections.sort((a, b) => a.name.localeCompare(b.name));

  const manifest: IconManifest = {
    version: '1.0.0',
    generated: new Date().toISOString(),
    basePath: 'assets/icons',
    collections: collections,
    totalIcons: totalIcons
  };

  // Write manifest
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`[icon-manifest] Generated manifest: ${collections.length} collections, ${totalIcons} icons`);
}

export default function iconManifestPlugin(): Plugin {
  let iconsDir: string;
  let manifestPath: string;
  let watcher: fs.FSWatcher | null = null;

  return {
    name: 'vite-plugin-icon-manifest',

    configResolved(config) {
      // Determine the public directory and icons path
      const publicDir = config.publicDir || path.join(config.root, 'public');
      iconsDir = path.join(publicDir, 'assets', 'icons');
      manifestPath = path.join(iconsDir, 'manifest.json');
    },

    buildStart() {
      // Generate manifest at build start
      generateManifest(iconsDir, manifestPath);
    },

    configureServer(server: ViteDevServer) {
      // Generate manifest on server start
      generateManifest(iconsDir, manifestPath);

      // Watch the icons directory for changes
      const watchDir = iconsDir;

      if (fs.existsSync(watchDir)) {
        console.log(`[icon-manifest] Watching for changes in: ${watchDir}`);

        // Use recursive watching
        watcher = fs.watch(watchDir, { recursive: true }, (eventType, filename) => {
          if (!filename) return;

          // Only react to SVG files or directory changes
          if (filename.endsWith('.svg') || !filename.includes('.')) {
            console.log(`[icon-manifest] Detected ${eventType}: ${filename}`);

            // Debounce: wait a bit for multiple rapid changes
            setTimeout(() => {
              generateManifest(iconsDir, manifestPath);

              // Trigger a full reload since the manifest changed
              server.ws.send({
                type: 'full-reload',
                path: '*'
              });
            }, 100);
          }
        });
      }
    },

    closeBundle() {
      // Clean up watcher when build completes
      if (watcher) {
        watcher.close();
        watcher = null;
      }
    }
  };
}
