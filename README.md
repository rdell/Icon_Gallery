# Icon Gallery

A beautiful, modern icon gallery application built with React, TypeScript, and Tailwind CSS. Browse, search, customize, and download hundreds of high-quality icons with an intuitive interface that supports both light and dark themes.

![Icon Gallery Screenshot](https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=800&h=400&fit=crop&crop=center)

## ✨ Features

### 🎨 **Beautiful Design**
- Modern, clean interface with smooth animations
- Dark and light theme support with system preference detection
- Responsive design that works on all devices
- Apple-level design aesthetics with attention to detail

### 🔍 **Powerful Search & Organization**
- **Smart Search**: Find icons instantly with real-time search
- **Organized Collections**: Icons grouped into logical categories:
  - Essential Icons
  - Arrows & Navigation
  - Interface Elements
  - Social Media
  - Devices & Hardware
  - Business & Finance
  - Communication
  - Illustrations

### 🎯 **Icon Customization**
- **Multiple Sizes**: Choose from 24px, 32px, 48px, 56px, 64px, 72px, 96px, or 128px
- **Custom Colors**: Use the color picker or enter hex codes directly
- **Live Preview**: See changes instantly as you customize

### 📱 **Interactive Lightbox**
- **Full-Screen View**: Click any icon to see it in a beautiful, maximized lightbox
- **Large Display**: Icons shown at optimal size for detailed inspection
- **Quick Actions**: Copy SVG code or download files directly from the lightbox
- **Keyboard Support**: Press Escape to close, click backdrop to exit

### 💾 **Export Options**
- **Copy SVG**: One-click copying of SVG code with your custom colors and sizes
- **Download Files**: Save icons as SVG files with your customizations
- **Production Ready**: All exports include proper formatting and optimization

### 🖼️ **Custom Image Support**
- **Drag & Drop**: Simply drag image files onto the gallery to add them
- **Multiple Formats**: Supports SVG, PNG, JPG, and JPEG files
- **Collection Organization**: Custom images are organized by selected collection
- **Seamless Integration**: Custom images work with all gallery features

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/icon-gallery.git
   cd icon-gallery
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to see the application

### Building for Production

```bash
# Build the application
npm run build

# Preview the production build
npm run preview
```

## 🛠️ Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Build Tool**: Vite for fast development and optimized builds
- **Icons**: Custom SVG icon system with dynamic imports
- **State Management**: React hooks (useState, useEffect, useMemo, useCallback)
- **File Processing**: FileReader API for drag-and-drop functionality

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   └── Lightbox.tsx     # Full-screen icon viewer
├── icons/               # Icon collections
│   ├── essential/       # Essential icons
│   ├── arrows/          # Navigation icons
│   ├── interface/       # UI elements
│   ├── social/          # Social media icons
│   ├── devices/         # Hardware icons
│   ├── business/        # Business & finance
│   ├── communication/   # Communication icons
│   ├── illustrations/   # Illustration graphics
│   └── index.ts         # Icon system logic
├── App.tsx              # Main application component
├── main.tsx             # Application entry point
└── index.css            # Global styles and Tailwind imports
```

## 🎨 Customization

### Adding New Icons

1. **Add SVG files** to the appropriate collection folder in `src/icons/`
2. **File naming**: Use kebab-case (e.g., `arrow-left.svg`)
3. **Auto-import**: Icons are automatically imported and available in the gallery

### Adding New Collections

1. **Create folder** in `src/icons/` with your collection name
2. **Update collections array** in `App.tsx`:
   ```typescript
   const ICON_COLLECTIONS = [
     // ... existing collections
     { id: 'your-collection', name: 'Your Collection Name', count: 0 },
   ];
   ```
3. **Update icon system** in `src/icons/index.ts` to include your collection

### Theming

The application uses a comprehensive design system built on Tailwind CSS:

- **Colors**: Primary blue palette with neutral grays
- **Spacing**: Consistent 8px grid system
- **Typography**: Clean, readable font hierarchy
- **Animations**: Smooth transitions and micro-interactions

## 🔧 Configuration

### Environment Variables

No environment variables are required for basic functionality. The application works out of the box.

### Vite Configuration

The project uses Vite with these key plugins:
- `@vitejs/plugin-react` - React support
- `vite-plugin-svgr` - SVG-as-React-component imports

## 📱 Browser Support

- **Modern Browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: iOS Safari 14+, Chrome Mobile 90+
- **Features Used**: ES2020, CSS Grid, Flexbox, File API, Clipboard API

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes** and test thoroughly
4. **Commit your changes**: `git commit -m 'Add amazing feature'`
5. **Push to the branch**: `git push origin feature/amazing-feature`
6. **Open a Pull Request**

### Contribution Guidelines

- Follow the existing code style and conventions
- Add icons to appropriate collections
- Test your changes across different browsers
- Update documentation if needed
- Ensure responsive design principles are maintained

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Icons**: Custom icon collection with modern, consistent design
- **Design Inspiration**: Apple Human Interface Guidelines
- **Stock Photos**: Unsplash for beautiful placeholder images
- **Community**: Thanks to all contributors and users

## 📞 Support

If you encounter any issues or have questions:

1. **Check the Issues**: Look through existing GitHub issues
2. **Create an Issue**: Describe your problem with steps to reproduce
3. **Discussions**: Use GitHub Discussions for general questions

---

**Made with ❤️ using React, TypeScript, and Tailwind CSS**

*Transform your design workflow with beautiful, customizable icons at your fingertips.*