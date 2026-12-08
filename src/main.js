
import * as THREE from 'three';
import './style.css';

document.querySelector('#app').innerHTML = `
  <main class="hero">
    <div class="glow glow-one"></div>
    <div class="glow glow-two"></div>

    <nav class="nav">
      <div class="logo">FAIQ<span>.</span></div>
      <div class="nav-label">AI & DATA SCIENCE DEVELOPER</div>
    </nav>

    <section class="content">
      <div class="intro">
        <p class="eyebrow">WELCOME TO MY DIGITAL WORLD</p>

        <h1>AI & DATA<br><span>SCIENCE</span><br><span>DEVELOPER.</span></h1>

        <p class="description">
          Building intelligent solutions with Python, SQL, Excel & Data Analytics.
        </p>

        <p class="learning">
          CURRENTLY LEARNING: MACHINE LEARNING · LLMs · RAG · AI AGENTS
        </p>

        <button id="revealBtn">
          REVEAL MY IDENTITY <span>↗</span>
        </button>

        <a class="resume-btn" href="/FAIQ-AHMED-Resume.docx" download>
          DOWNLOAD RESUME <span>↓</span>
        </a>

        <p class="hint">MOVE YOUR MOUSE · CLICK TO EXPLORE</p>
      </div>

      <div class="portrait">
        <div class="developer-text">DEVELOPER</div>
        <div id="three-container"></div>
        <img id="real-photo" src="/faiq.webp.png" alt="Faiq portrait">
        <div class="portrait-label">01 / DIGITAL IDENTITY</div>
      </div>
    </section>

    <footer>
      <span>FAIQ — AI & DATA SCIENCE PORTFOLIO</span>
      <span>DESIGNED WITH CREATIVITY © 2026</span>
    </footer>
  </main>
`;

const container = document.querySelector('#three-container');
const photo = document.querySelector('#real-photo');
const revealBtn = document.querySelector('#revealBtn');

const IMAGE_PATH = '/faiq.webp.png';
const PARTICLE_COUNT = 24000;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  100
);

camera.position.z = 6.5;

const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

const portraitGroup = new THREE.Group();
scene.add(portraitGroup);

let particles = null;
let originalPositions = null;
let scatteredPositions = null;

let revealProgress = 0;
let targetReveal = 0;

let mouseX = 0;
let mouseY = 0;

photo.style.opacity = 0;

// Load portrait
const image = new Image();

image.onload = () => {
  console.log('FAIQ portrait loaded');

  const canvas = document.createElement('canvas');
  const width = 500;
  const height = Math.round(width * image.height / image.width);

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', {
    willReadFrequently: true
  });

  ctx.drawImage(image, 0, 0, width, height);

  const pixels = ctx.getImageData(
    0, 0, width, height
  ).data;

  const candidates = [];

  // Collect visible image pixels
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;

      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];
      const alpha = pixels[index + 3];

      const brightness = (r + g + b) / 3;

      if (alpha < 40 || brightness < 13) continue;

      candidates.push({
        x,
        y,
        brightness
      });
    }
  }

  if (candidates.length === 0) {
    console.error('No visible portrait pixels found.');
    return;
  }

  const positions = [];
  const colors = [];

  // Fit portrait inside container
  const scale = Math.min(
    4.6 / width,
    5.1 / height
  );

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const pixel = candidates[
      Math.floor(Math.random() * candidates.length)
    ];

    const depth =
      (pixel.brightness / 255) * 0.45 +
      (Math.random() - 0.5) * 0.35;

    positions.push(
      (pixel.x - width / 2) * scale,
      -(pixel.y - height / 2) * scale,
      depth
    );

    // Orange and deep red particles
    const orange = Math.random() > 0.35;

    colors.push(
      1,
      orange
        ? 0.18 + Math.random() * 0.24
        : 0.008 + Math.random() * 0.06,
      0.002 + Math.random() * 0.018
    );
  }

  const geometry = new THREE.BufferGeometry();

  originalPositions = new Float32Array(positions);
  scatteredPositions = new Float32Array(positions.length);

  for (let i = 0; i < positions.length; i += 3) {
    scatteredPositions[i] =
      positions[i] + (Math.random() - 0.5) * 10;

    scatteredPositions[i + 1] =
      positions[i + 1] + (Math.random() - 0.5) * 10;

    scatteredPositions[i + 2] =
      positions[i + 2] + (Math.random() - 0.5) * 7;
  }

  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(
      originalPositions.slice(),
      3
    )
  );

  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(colors, 3)
  );

  const material = new THREE.PointsMaterial({
    size: 0.035,
    vertexColors: true,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    toneMapped: false
  });

  particles = new THREE.Points(geometry, material);
  portraitGroup.add(particles);

  console.log('Particles created:', PARTICLE_COUNT);
};

image.onerror = () => {
  console.error('Image not found:', IMAGE_PATH);
  alert('Photo nahi mili. Public folder mein faiq.webp.png check karo.');
};

image.src = IMAGE_PATH;

// Reveal animation
function reveal() {
  targetReveal = targetReveal === 0 ? 1 : 0;

  revealBtn.innerHTML = targetReveal === 1
    ? 'SHOW PARTICLE PORTRAIT <span>↗</span>'
    : 'REVEAL MY IDENTITY <span>↗</span>';
}

revealBtn.addEventListener('click', reveal);
container.addEventListener('click', reveal);

// Mouse movement: 3D rotation
window.addEventListener('pointermove', (event) => {
  const rect = container.getBoundingClientRect();

  mouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
  mouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

  mouseX = THREE.MathUtils.clamp(mouseX, -1.5, 1.5);
  mouseY = THREE.MathUtils.clamp(mouseY, -1.5, 1.5);
});

function animate() {
  requestAnimationFrame(animate);

  revealProgress +=
    (targetReveal - revealProgress) * 0.055;

  if (particles) {
    const positions =
      particles.geometry.attributes.position.array;

    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = THREE.MathUtils.lerp(
        originalPositions[i],
        scatteredPositions[i],
        revealProgress
      );

      positions[i + 1] = THREE.MathUtils.lerp(
        originalPositions[i + 1],
        scatteredPositions[i + 1],
        revealProgress
      );

      positions[i + 2] = THREE.MathUtils.lerp(
        originalPositions[i + 2],
        scatteredPositions[i + 2],
        revealProgress
      );
    }

    particles.geometry.attributes.position.needsUpdate = true;
    particles.material.opacity = 1 - revealProgress;

    photo.style.opacity = revealProgress;
  }

  // 3D mouse movement
  const time = performance.now() * 0.0005;

  portraitGroup.rotation.y +=
    (mouseX * 0.48 - portraitGroup.rotation.y) * 0.045;

  portraitGroup.rotation.x +=
    (-mouseY * 0.32 - portraitGroup.rotation.x) * 0.045;

  portraitGroup.rotation.y += Math.sin(time) * 0.0008;

  renderer.render(scene, camera);
}

animate();

// Responsive resize
window.addEventListener('resize', () => {
  const width = container.clientWidth;
  const height = container.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
});
