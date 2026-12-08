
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

// SCENE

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
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

const portraitGroup = new THREE.Group();
scene.add(portraitGroup);

// PARTICLE VARIABLES

let particles = null;

let originalPositions = null;
let scatteredPositions = null;
let originalColors = null;

let particleDelays = null;
let particleSeeds = null;
let particleVerticalProgress = null;

let revealProgress = 0;
let transitionFrom = 0;
let transitionTarget = 0;
let transitionTime = 0;

const REVEAL_DURATION = 3.2;

// Reveal edge width
const REVEAL_BAND = 0.16;

let mouseX = 0;
let mouseY = 0;

let smoothMouseX = 0;
let smoothMouseY = 0;

// Photo starts completely hidden, ready to reveal from top

photo.style.opacity = 1;
photo.style.clipPath = 'inset(0 0 100% 0)';

// LOAD PORTRAIT

const image = new Image();

image.onload = () => {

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

  // FIND VISIBLE PIXELS

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {

      const index = (y * width + x) * 4;

      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];
      const alpha = pixels[index + 3];

      const brightness = (r + g + b) / 3;

      if (alpha < 40 || brightness < 13) continue;

      candidates.push({ x, y, brightness });
    }
  }

  if (!candidates.length) {
    console.error('No visible portrait pixels found.');
    return;
  }

  const positions = [];
  const colors = [];

  const scale = Math.min(
    4.6 / width,
    5.1 / height
  );

  // CREATE PORTRAIT PARTICLES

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

    const orange = Math.random() > 0.35;

    colors.push(
      1,
      orange
        ? 0.18 + Math.random() * 0.24
        : 0.008 + Math.random() * 0.06,
      0.002 + Math.random() * 0.018
    );
  }

  originalPositions = new Float32Array(positions);
  scatteredPositions = new Float32Array(positions.length);
  originalColors = new Float32Array(colors);

  particleDelays = new Float32Array(PARTICLE_COUNT);
  particleSeeds = new Float32Array(PARTICLE_COUNT);
  particleVerticalProgress = new Float32Array(PARTICLE_COUNT);

  // FIND TOP AND BOTTOM OF PARTICLE PORTRAIT

  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const y = originalPositions[i * 3 + 1];

    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }

  // SCATTER POSITIONS + VERTICAL REVEAL ORDER

  for (let i = 0; i < PARTICLE_COUNT; i++) {

    const p = i * 3;

    const angle = Math.random() * Math.PI * 2;
    const distance = 3 + Math.random() * 7;

    scatteredPositions[p] =
      positions[p] + Math.cos(angle) * distance;

    scatteredPositions[p + 1] =
      positions[p + 1] + Math.sin(angle) * distance;

    scatteredPositions[p + 2] =
      positions[p + 2] + (Math.random() - 0.5) * 8;

    // Top particles reveal first, bottom particles last

    particleVerticalProgress[i] =
      (maxY - originalPositions[p + 1]) /
      (maxY - minY);

    particleDelays[i] = Math.random() * 0.08;
    particleSeeds[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();

  const positionAttribute = new THREE.BufferAttribute(
    originalPositions.slice(),
    3
  );

  positionAttribute.setUsage(THREE.DynamicDrawUsage);

  geometry.setAttribute('position', positionAttribute);

  const colorAttribute = new THREE.BufferAttribute(
    originalColors.slice(),
    3
  );

  colorAttribute.setUsage(THREE.DynamicDrawUsage);

  geometry.setAttribute('color', colorAttribute);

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

  console.log('Top-to-bottom portrait particles created:', PARTICLE_COUNT);
};

image.onerror = () => {
  console.error('Image not found:', IMAGE_PATH);
};

image.src = IMAGE_PATH;

// REVEAL BUTTON

function reveal() {

  transitionFrom = revealProgress;

  transitionTarget = transitionTarget === 0 ? 1 : 0;

  transitionTime = 0;

  revealBtn.innerHTML = transitionTarget === 1
    ? 'SHOW PARTICLE PORTRAIT <span>↗</span>'
    : 'REVEAL MY IDENTITY <span>↗</span>';
}

revealBtn.addEventListener('click', reveal);
container.addEventListener('click', reveal);

// SMOOTH MOUSE TRACKING

window.addEventListener('pointermove', (event) => {

  const rect = container.getBoundingClientRect();

  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  ) {
    return;
  }

  mouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
  mouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

  mouseX = THREE.MathUtils.clamp(mouseX, -1, 1);
  mouseY = THREE.MathUtils.clamp(mouseY, -1, 1);
});

container.addEventListener('pointerleave', () => {
  mouseX = 0;
  mouseY = 0;
});

// SMOOTH EASING

function smootherStep(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

// ANIMATION LOOP

let previousTime = 0;

function animate(currentTime = 0) {

  requestAnimationFrame(animate);

  const delta = previousTime
    ? Math.min((currentTime - previousTime) / 1000, 0.05)
    : 0;

  previousTime = currentTime;

  // REVEAL TRANSITION

  if (Math.abs(transitionTarget - revealProgress) > 0.0001) {

    transitionTime += delta;

    const duration =
      REVEAL_DURATION * Math.abs(transitionTarget - transitionFrom);

    const t = clamp01(transitionTime / duration);

    const eased = smootherStep(t);

    revealProgress = THREE.MathUtils.lerp(
      transitionFrom,
      transitionTarget,
      eased
    );

  } else {
    revealProgress = transitionTarget;
  }

  // TOP-TO-BOTTOM PHOTO REVEAL

  const globalProgress = smootherStep(revealProgress);

  // Reveal the actual photo from top towards bottom

  photo.style.clipPath =
    `inset(0 0 ${(1 - globalProgress) * 100}% 0)`;

  // PARTICLE ANIMATION

  if (particles && originalPositions) {

    const positions =
      particles.geometry.attributes.position.array;

    const colorAttribute =
      particles.geometry.attributes.color;

    const particleColors = colorAttribute.array;

    for (let i = 0; i < PARTICLE_COUNT; i++) {

      const p = i * 3;

      // Each particle follows the moving horizontal reveal front

      const verticalPosition = particleVerticalProgress[i];

      const delay = particleDelays[i];

      const localProgress = clamp01(
        (globalProgress -
          verticalPosition * (1 - REVEAL_BAND) -
          delay * 0.04) / REVEAL_BAND
      );

      const movement = smootherStep(localProgress);

      const wave = particleSeeds[i];

      const swirl = Math.sin(
        movement * Math.PI + wave
      ) * 0.12;

      // Move particles away as the reveal line passes

      positions[p] = THREE.MathUtils.lerp(
        originalPositions[p],
        scatteredPositions[p],
        movement
      ) + swirl;

      positions[p + 1] = THREE.MathUtils.lerp(
        originalPositions[p + 1],
        scatteredPositions[p + 1],
        movement
      ) + swirl * 0.6;

      positions[p + 2] = THREE.MathUtils.lerp(
        originalPositions[p + 2],
        scatteredPositions[p + 2],
        movement
      );

      // Fade each particle individually instead of all at once

      const visibility = 1 - movement;

      particleColors[p] =
        originalColors[p] * visibility;

      particleColors[p + 1] =
        originalColors[p + 1] * visibility;

      particleColors[p + 2] =
        originalColors[p + 2] * visibility;
    }

    particles.geometry.attributes.position.needsUpdate = true;
    colorAttribute.needsUpdate = true;
  }

  // SMOOTH MOUSE FOLLOW

  const mouseSmoothing = 1 - Math.exp(-5 * delta);

  smoothMouseX += (mouseX - smoothMouseX) * mouseSmoothing;
  smoothMouseY += (mouseY - smoothMouseY) * mouseSmoothing;

  const time = currentTime * 0.0005;

  const targetRotationY = smoothMouseX * 0.48;
  const targetRotationX = -smoothMouseY * 0.32;

  const rotationSmoothing = 1 - Math.exp(-3.5 * delta);

  portraitGroup.rotation.y +=
    (targetRotationY - portraitGroup.rotation.y) * rotationSmoothing;

  portraitGroup.rotation.x +=
    (targetRotationX - portraitGroup.rotation.x) * rotationSmoothing;

  // Gentle idle movement

  portraitGroup.rotation.y += Math.sin(time) * 0.0005;

  renderer.render(scene, camera);
}

animate();

// RESPONSIVE RESIZE

function resize() {

  const width = container.clientWidth;
  const height = container.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
}

window.addEventListener('resize', resize);
