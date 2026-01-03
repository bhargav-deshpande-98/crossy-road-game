# 🐔 Crossy Road

A fun endless hopper game inspired by the classic Crossy Road, built with React, TypeScript, and Canvas.

## Features

- 🎮 **Classic Crossy Road gameplay** - Hop forward, avoid obstacles
- 🚗 **Multiple obstacle types** - Cars, trucks, buses, trains, rivers
- 🌊 **Dynamic environments** - Grass, roads, train tracks, water with logs
- 🦅 **Eagle mechanic** - Don't stay idle too long!
- 🪙 **Coin collection** - Collect coins as you progress
- 📱 **Mobile-friendly** - Touch controls with swipe gestures
- ⌨️ **Keyboard support** - Arrow keys or WASD

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **HTML5 Canvas** - Game rendering

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Controls

| Input | Action |
|-------|--------|
| Tap / Click / ↑ / W / Space | Hop forward |
| Swipe Left / ← / A | Move left |
| Swipe Right / → / D | Move right |
| Swipe Down / ↓ / S | Move backward |

## Project Structure

```
src/
├── components/     # React UI components
│   └── ui/        # Reusable UI components
├── game/          # Game engine & logic
│   ├── constants.ts
│   ├── types.ts
│   ├── Player.ts
│   ├── Row.ts
│   ├── Eagle.ts
│   └── GameEngine.ts
├── hooks/         # Custom React hooks
├── lib/           # Utilities
├── pages/         # Page components
├── App.tsx
└── main.tsx
```

## License

MIT
