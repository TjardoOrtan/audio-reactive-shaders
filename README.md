# Audio Reactive Shaders

A collection of beautiful, interactive WebGL shaders that react to audio input in real-time. Built with React, Three.js, and GLSL shaders.

![Audio Reactive Shaders Preview](./public/preview.png)

## 🎨 Features

- **Real-time Audio Analysis**: Visualizations respond to audio frequencies (low, mid, high)
- **Interactive Controls**: Adjust parameters on the fly
- **Multiple Visuals**: Switch between different shader scenes
- **Responsive Design**: Works on various screen sizes
- **Modern Web Stack**: Built with React 19, Vite, and Three.js

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/audio-reactive-shaders.git
   cd audio-reactive-shaders
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn
   ```

3. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

## 🎭 Available Shaders

- **Shaytan Revived**: Dark, pulsating fractal patterns
- **Cosmic Storm**: Swirling nebula with lightning effects
- **Audio Matrix**: Digital rain visualization
- **Bass Vortex**: Spiral patterns driven by bass frequencies
- **Neon Grid**: Pulsing grid that reacts to mid frequencies
- **Fractal Sphere**: 3D fractal that morphs with audio
- **Audio Ripples**: Water-like ripples from audio input
- **Rainy Days**: Soothing rain effect with audio reactivity
- **Gyroid Pulse**: Mathematical gyroid patterns that pulse to the beat
- **Kaleidoscope**: Symmetrical patterns that shift with music

## 🛠️ Development

### Project Structure

```
src/
├── shaders/
│   └── scenes/         # GLSL shader code
├── components/         # React components
├── hooks/              # Custom React hooks
└── utils/              # Utility functions
```

### Adding a New Shader

1. Create a new `.js` file in `src/shaders/scenes/`
2. Export a shader configuration object with a name and fragment shader code
3. Import and add it to the shaders array in `src/App.jsx`

### Building for Production

```bash
npm run build
# or
yarn build
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Three.js](https://threejs.org/) for 3D rendering
- [Vite](https://vitejs.dev/) for the build tooling
- [shader-park-core](https://github.com/shader-park/shader-park-core) for shader utilities
- All contributors and open-source projects that made this possible
