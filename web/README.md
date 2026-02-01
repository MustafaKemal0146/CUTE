# 🐝 C.U.T.E Web Application

```
╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║   ██████╗██╗   ██╗████████╗███████╗     🌐                                   ║
║  ██╔════╝██║   ██║╚══██╔══╝██╔════╝                                          ║
║  ██║     ██║   ██║   ██║   █████╗       Web                                  ║
║  ██║     ██║   ██║   ██║   ██╔══╝       Application                          ║
║  ╚██████╗╚██████╔╝   ██║   ███████╗                                          ║
║   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝                                          ║
║                                                                               ║
║  "Beautiful UI for Swarm Intelligence"                                        ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
```

Modern React frontend for C.U.T.E - Council-based Unified Thinking Engine.

---

## ✨ Features

- **Glassmorphism Design**: Beautiful frosted glass UI
- **2D/3D Visualizations**: Watch AI agents deliberate in real-time
- **30 Council Templates**: Pre-configured decision councils
- **Real-time Streaming**: Live agent responses via SSE
- **Responsive Design**: Works on desktop and mobile
- **Dark Mode**: Easy on the eyes

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running on `http://localhost:4000`

### Installation

```bash
cd web
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
web/
├── src/
│   ├── api/              # API client
│   ├── components/
│   │   ├── council/      # Council creation & visualization
│   │   ├── history/      # Session history
│   │   ├── layout/       # Sidebar, header
│   │   ├── session/      # Session view, agent panels
│   │   ├── ui/           # Reusable UI components
│   │   └── verdict/      # Verdict display
│   ├── hooks/            # Custom React hooks
│   ├── pages/            # Page components
│   ├── stores/           # Zustand stores
│   ├── types/            # TypeScript types
│   ├── App.tsx           # Main app component
│   └── main.tsx          # Entry point
├── public/               # Static assets
├── index.html            # HTML template
└── package.json          # Dependencies
```

---

## 🎨 UI Components

### GlassCard
Glassmorphism container with blur effect.

```tsx
<GlassCard variant="hover">
  Content here
</GlassCard>
```

### AnimatedButton
Button with hover animations.

```tsx
<AnimatedButton variant="primary" size="lg">
  Click me
</AnimatedButton>
```

### BeeLoader
Animated loading indicator with bee emoji.

```tsx
<BeeLoader label="Loading..." />
```

### CircularConfidence
Circular progress indicator for confidence scores.

```tsx
<CircularConfidence score={85} size={120} />
```

---

## 📱 Pages

### Home (`/`)
Landing page with feature overview and quick actions.

### Create Council (`/create`)
Template selection and problem input wizard.

### Session View (`/session/:id`)
Real-time council session with:
- Phase progress indicator
- 2D/3D agent visualization
- Streaming agent responses
- Final verdict display

### History (`/history`)
List of past sessions with filtering.

### Settings (`/settings`)
- API key configuration
- Phase model selection
- Quick presets

---

## 🔧 Configuration

### Environment Variables

Create `.env` file:

```env
VITE_API_URL=http://localhost:4000/api
```

### Tailwind Config

Custom colors defined in `tailwind.config.js`:

```js
colors: {
  honey: {
    400: '#f59e0b',
    500: '#d97706',
    600: '#b45309',
  }
}
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| Three.js | 3D visualization |
| Zustand | State management |
| Axios | HTTP client |

---

## 📦 Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Type check
npm run typecheck
```

---

## 🎯 Key Features

### Real-time Streaming
Uses Server-Sent Events (SSE) to stream agent responses:

```tsx
const { isConnected } = useStreaming(sessionId, {
  onEvent: (event) => {
    // Handle streaming events
  }
});
```

### 3D Visualization
Interactive 3D council visualization with Three.js:
- Animated agent avatars
- Communication lines between agents
- Phase-based animations

### Template Categories
Templates organized into:
- **Base Councils** (15): Standard, Quick, Creative, etc.
- **Specialized** (15): Education, Healthcare, Gaming, etc.

---

## 🐛 Troubleshooting

### "Failed to fetch" errors
Make sure the backend is running:
```bash
# From project root
npm run dev
```

### Blank page
Check browser console for errors. Common issues:
- Missing environment variables
- CORS issues

### Slow 3D visualization
Try switching to 2D mode using the toggle button.

---

## 👨‍💻 Author

**Mustafa Kemal Çıngıl**

---

## 📄 License

MIT License
