# Icon Gallery

A modern, responsive React application for browsing, customizing, and exporting SVG icons from dynamic collections. Built with React, Tailwind CSS, and featuring premium UI elements like animations, lightbox previews, and theme toggling.

## Description

Icon Gallery allows users to explore icon sets organized into collections. Icons can be searched, resized, recolored, copied to the clipboard, or downloaded as SVG files. The app supports dark/light modes, responsive design, and accessibility features. Collections are dynamically loaded from icon directories, making it easy to add or remove icons without code changes.

## Features

- **Dynamic Collections**: Automatically detects and lists icon collections from directories (only shows collections with icons).
- **Search Functionality**: Real-time filtering of icons by name.
- **Customization**:
  - Adjustable icon sizes (24px to 128px).
  - Color picker with hex input and preview.
- **Theme Support**: Dark/Light mode toggle with local storage persistence and system preference detection.
- **Export Options**:
  - Copy SVG to clipboard (with applied color and size).
  - Download SVG files.
- **Lightbox Preview**: Enlarged icon view with copy/download actions and smooth animations.
- **Animations & UX**:
  - Fade-in, slide-in, and scale animations for elements.
  - Physics-based smooth scroll-to-top button.
  - Backdrop blur, gradients, and premium shadows for a polished look.
- **Responsive Design**: Mobile-friendly with sidebar drawer on small screens.
- **Accessibility**: Keyboard navigation, ARIA labels, focus rings, and WCAG-compliant contrasts.
- **Empty States**: User-friendly messages for no results or empty collections.
- **Performance**: Memoized computations for efficient rendering.

## Screenshots

*(Add screenshots here if available, e.g., via GitHub issues or external links)*

- Light Mode Grid View
- Dark Mode Lightbox Preview
- Collection Sidebar

## Installation

### Prerequisites

- Node.js (v18+ recommended)
- npm or yarn

### Steps

1. Clone the repository:
   ```
   git clone https://github.com/your-username/icon-gallery.git
   cd icon-gallery
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Run the development server:
   ```
   npm run dev
   ```

   The app will be available at `http://localhost:3000` (or the port specified by your setup).

## Usage

### Adding Icons

1. Place your SVG files in the `src/icons/` directory (or wherever configured in `./icons.ts`).
2. Organize icons into subfolders (e.g., `src/icons/heroicons/`, `src/icons/feather/`).
3. Each subfolder becomes a "collection" in the app.
4. Restart the dev server or rebuild for changes to take effect.

### Interacting with the App

- **Select Collection**: Choose from the sidebar (desktop) or menu (mobile).
- **Search**: Type in the search bar to filter icons.
- **Customize**:
  - Use the dropdown for size.
  - Enter hex code or use the color preview.
- **View Icon**: Click an icon card to open the lightbox.
- **Export**:
  - Copy: Copies SVG code with current color/size.
  - Download: Saves as `.svg` file.
- **Theme Toggle**: Switch between dark/light modes.
- **Scroll to Top**: Appears after scrolling down; uses smooth, physics-based animation.

### Configuration

- **Icon Sizes**: Modify `ICON_SIZES` array in `App.tsx` to add/remove sizes.
- **Colors**: Default colors are black/white; custom colors persist unless reset by theme change.
- **Collections**: Handled via `getAvailableCollections()` and `getIconsByCollection()` in `./icons.ts`. Customize import logic if needed.
- **Styling**: Tailwind CSS classes in `index.css`; extend variables like `--primary-color` for theming.

## Dependencies

- **Core**:
  - React (^18.0.0)
  - React DOM (^18.0.0)
- **Styling**:
  - Tailwind CSS (^3.0.0)
  - Autoprefixer
  - PostCSS
- **Other**:
  - TypeScript (for type safety)
  - Vite or Create React App (assumed build tool)

Full list in `package.json`.

## Development

- **Build**: `npm run build`
- **Lint**: `npm run lint` (if ESLint configured)
- **Test**: Add tests with Jest/Vitest if needed.

### Code Structure

- `App.tsx`: Main component handling state, UI, and logic.
- `Lightbox.tsx`: Modal for enlarged icon preview.
- `index.css`: Tailwind base, components, utilities, and custom styles/animations.
- `./icons.ts`: Icon import and collection management.
- `components/`: Reusable components (e.g., Lightbox).

## Contributing

Contributions welcome! Please follow these steps:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Acknowledgments

- Inspired by icon libraries like Heroicons, Feather Icons.
- Uses premium UI patterns for a polished experience.
- Built by Robert Dell'Aquila, ADUSA Research & Design Team (robert.dellaquila@adusa.com).

If you encounter issues or have suggestions, open an issue on GitHub! 🚀
