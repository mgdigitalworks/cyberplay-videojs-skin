import '@videojs/html/i18n';
import '@/video/skin';
import './site.css';
import { mountCyberGlobe } from './globe';
import { mountCyberParticles } from './particles';

import { createPlayer } from '../src/frame/player';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('CyberPlay: #app element not found.');

app.innerHTML = `
  <div class="cyber-site">
    <header class="site-header" id="home">
      <a class="brand" href="#home" aria-label="CyberPlay home">
        <span class="brand-symbol" aria-hidden="true">
          <svg viewBox="0 0 80 76" xmlns="http://www.w3.org/2000/svg" focusable="false">
            <defs><linearGradient id="cyberplay-logo-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#48f7ff"/><stop offset="1" stop-color="#00a8ff"/></linearGradient></defs>
            <path d="M12 6 Q8 5 8 12 L8 64 Q8 71 14 68 L69 40 Q75 37 69 34 Z" fill="none" stroke="url(#cyberplay-logo-gradient)" stroke-width="4" stroke-linejoin="round"/>
            <path d="M25 23 L53 37 L25 51 Z" fill="#35eaff"/>
          </svg>
        </span>
        <span class="brand-word">Cyber<span class="brand-accent">Play</span><small>Video.js Skin</small></span>
      </a>
      <button class="mobile-menu-toggle" type="button" aria-label="Abrir menu" aria-controls="cyberplay-navigation" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
      <nav class="site-nav" id="cyberplay-navigation" aria-label="Main navigation">
        <a href="#home">Home</a>
        <a href="#features">Features</a>
        <a href="#demo">Demo</a>
        <a href="#documentation">Documentation</a>
        <a href="#download">Download</a>
      </nav>
      <div class="header-links">
        <a class="github-icon" href="#documentation" aria-label="GitHub repository — link pending" title="GitHub repository link pending">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M12 .75a11.25 11.25 0 0 0-3.558 21.923c.563.105.77-.244.77-.543 0-.267-.01-.975-.015-1.914-3.133.681-3.795-1.51-3.795-1.51-.513-1.303-1.252-1.65-1.252-1.65-1.024-.7.078-.686.078-.686 1.133.08 1.73 1.163 1.73 1.163 1.007 1.725 2.642 1.227 3.287.939.102-.729.394-1.227.717-1.509-2.501-.284-5.13-1.25-5.13-5.561 0-1.228.439-2.232 1.16-3.019-.117-.285-.503-1.43.11-2.98 0 0 .944-.302 3.094 1.153a10.79 10.79 0 0 1 5.634 0c2.15-1.455 3.092-1.153 3.092-1.153.615 1.55.229 2.695.113 2.98.723.787 1.157 1.791 1.157 3.019 0 4.322-2.633 5.274-5.142 5.553.405.35.766 1.04.766 2.096 0 1.514-.014 2.736-.014 3.107 0 .302.203.654.776.542A11.25 11.25 0 0 0 12 .75Z"/></svg>
        </a>
        <a class="header-action" href="#demo">Explore player ↗</a>
      </div>
    </header>

    <main>
      <section class="hero" aria-labelledby="hero-title">
        <div class="corner-circuit circuit-top" aria-hidden="true"></div>
        <div class="corner-circuit circuit-bottom" aria-hidden="true"></div>
        <div class="hero-glow" aria-hidden="true"></div>

        <div class="hero-content">
          <span class="eyebrow">CYBERPLAY <span class="eyebrow-line"></span></span>
          <h1 id="hero-title">A Modern Skin<br>for <span class="cyberplay-title-word">Video.js</span></h1>
          <p>A futuristic, lightweight and responsive video player experience, featuring elegant glass controls and a refined neon aesthetic.</p>

          <div class="hero-actions">
            <a class="primary-button" href="#download">↓ &nbsp; Download Skin</a>
            <a class="secondary-button" href="#demo">▷ &nbsp; View Demo</a>
          </div>
        </div>

        <div class="hero-visual" id="demo">
          <div class="digital-globe" aria-hidden="true"></div>
          <div class="demo-stage cyberplay-energy-frame">
            <div class="demo-player" id="cyberplay-demo" aria-label="Interactive CyberPlay video player"></div>
          </div>
        </div>
      </section>

      <section class="features-section" id="features" aria-label="CyberPlay features">
        <article class="feature-card">
          <span class="feature-icon" aria-hidden="true">ϟ</span>
          <div><h2>High Performance</h2><p>Lightweight, fast and optimized</p></div>
        </article>
        <article class="feature-card">
          <span class="feature-icon" aria-hidden="true">▣</span>
          <div><h2>Customizable</h2><p>Adapt it to your project</p></div>
        </article>
        <article class="feature-card">
          <span class="feature-icon" aria-hidden="true">⬡</span>
          <div><h2>Accessible</h2><p>Built with usability in mind</p></div>
        </article>
        <article class="feature-card">
          <span class="feature-icon" aria-hidden="true">⌘</span>
          <div><h2>Ready to Use</h2><p>Designed for Video.js integration</p></div>
        </article>
      </section>
      <div id="documentation" class="anchor-target" aria-hidden="true"></div>
      <div id="download" class="anchor-target" aria-hidden="true"></div>
    </main>

    <footer class="site-footer">
      <span>CYBER<span class="brand-accent">PLAY</span></span>
      <small>© ${new Date().getFullYear()} CyberPlay · Modern Video Player Experience</small>
    </footer>
  </div>
`;

const demo = document.querySelector<HTMLDivElement>('#cyberplay-demo');
if (demo) demo.append(createPlayer());

const globeElement = document.querySelector<HTMLElement>('.digital-globe');
if (globeElement) mountCyberGlobe(globeElement);

const cyberSite = document.querySelector<HTMLElement>('.cyber-site');
if (cyberSite) mountCyberParticles(cyberSite);

// Mobile navigation: accessible toggle, close on selection or Escape.
const menuToggle = document.querySelector<HTMLButtonElement>('.mobile-menu-toggle');
const siteNav = document.querySelector<HTMLElement>('#cyberplay-navigation');
if (menuToggle && siteNav) {
  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu');
    siteNav.classList.remove('is-open');
  };
  menuToggle.addEventListener('click', () => {
    const willOpen = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(willOpen));
    menuToggle.setAttribute('aria-label', willOpen ? 'Fechar menu' : 'Abrir menu');
    siteNav.classList.toggle('is-open', willOpen);
  });
  siteNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', event => {
    if (event.target instanceof Node && !menuToggle.contains(event.target) && !siteNav.contains(event.target)) closeMenu();
  });
}
