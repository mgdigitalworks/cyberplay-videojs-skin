
<p align="center">
  <img src="./banner-cyberplay.png" alt="CyberPlay — Video.js Skin" width="100%" />
</p>

<div align="center">

### A Modern Skin for Video.js v10

Futuristic aesthetics. Elegant glass controls. Creative technology.

![Video.js](https://img.shields.io/badge/Video.js-10.3.0-00DBDE?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

**Designed and developed by MG Digital Works**

</div>

---

## Overview

CyberPlay is a custom video player skin built for Video.js v10, combining futuristic neon aesthetics, glassmorphism and modern interface design.

Developed from the Video.js Scaffold skin, CyberPlay explores the intersection of software engineering, visual design and user experience.

The project includes a dedicated interactive workbench for testing the skin across different screen sizes, aspect ratios, languages and playback configurations.

## Key Features

- Futuristic neon-inspired visual identity.
- Glass-style player controls.
- Custom playback interface.
- Responsive player design.
- Configurable player dimensions and aspect ratios.
- Interactive preview workbench.
- Color scheme configuration.
- Language and RTL text direction options.
- Configurable autoplay, muted, loop and preload settings.
- Support for static hosting.

## Project Showcase

CyberPlay was created as a creative exploration of modern video player interfaces, combining functionality with a distinctive visual experience.

The project focuses on:

- Front-end development
- UI/UX design
- Custom interface styling
- Responsive design
- Creative technology

## Technologies

### Video Player Skin

- Video.js 10.3.0
- HTML
- CSS
- TypeScript

### Preview & Development Environment

- React
- Vite
- Three.js
- Tailwind CSS
- Base UI
- Heroicons
- Mux Video

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/mgdigitalworks/cyberplay-videojs-skin.git
cd cyberplay-videojs-skin
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

The interactive workbench allows you to explore the CyberPlay skin and customize the preview configuration.

## Available Commands

| Command | Description |
| --- | --- |
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Generate the production build |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run deploy` | Open the deployment workflow |

## Interactive Workbench

The preview environment provides configuration options for:

- Player width
- Aspect ratio
- Color scheme
- Language
- Text direction
- Autoplay
- Muted playback
- Loop
- Preload

Settings can also be configured through URL parameters.

Example:

```
/?width=384&ratio=9:16&dir=rtl&locale=ar
```

Standalone preview:

```
/preview.html#width=384&ratio=9:16
```

## Project Structure

```
cyberplay/
├── apps/
│   └── preview/
│       ├── public/
│       └── src/
│           ├── shell/
│           └── frame/
├── src/
│   ├── video/
│   ├── styles/
│   └── skin.css
├── .gitignore
├── package.json
├── package-lock.json
├── skin.json
├── tsconfig.json
├── vite.config.ts
├── netlify.toml
├── vercel.json
└── README.md
```

The `src/` directory contains the custom video player skin.

The `apps/preview/` directory contains the interactive workbench used to demonstrate and test the skin.

## Deployment

CyberPlay includes deployment configurations for:

- Vercel
- Netlify
- Cloudflare Pages

To start the deployment workflow:

```bash
npm run deploy
```

To select a specific hosting provider:

```bash
npm run deploy vercel
```

Alternatively, generate a production build:

```bash
npm run build
```

The generated `dist/` directory can be deployed to a compatible static hosting service.

## Documentation

For more information about Video.js skin development:

- [Build your own skin](https://videojs.org/docs/framework/html/guides/build-your-own-skin)
- [Customize skins](https://videojs.org/docs/framework/html/guides/customize-skins)
- [UI components](https://videojs.org/docs/framework/html/guides/ui-components)

## Credits

CyberPlay is a custom creative project developed by MG Digital Works, based on the Video.js Scaffold skin.

Special thanks to the Video.js community and the developers of the technologies used in this project.

## License

Licensing terms for the original CyberPlay contributions are pending.

Third-party components remain subject to their respective licenses.

## About MG Digital Works

MG Digital Works is an independent creative digital studio exploring the intersection of design, technology and imagination.

<div align="center">

[![GitHub](https://img.shields.io/badge/GitHub-050810?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mgdigitalworks)
[![Contra](https://img.shields.io/badge/Contra-050810?style=for-the-badge&logo=contra&logoColor=B9A3F8)](https://contra.com/mgdigitalworks)
[![X](https://img.shields.io/badge/X-050810?style=for-the-badge&logo=x&logoColor=white)](https://x.com/mgdigitalwork)
[![TikTok](https://img.shields.io/badge/TikTok-050810?style=for-the-badge&logo=tiktok&logoColor=00DBDE)](https://www.tiktok.com/@mgdigitalworks/)

---

### Where imagination meets technology.

**MG Digital Works**

DESIGN · DEVELOPMENT · AI & INNOVATION

*Beyond the ordinary.*

© 2026 MG Digital Works.

</div>
