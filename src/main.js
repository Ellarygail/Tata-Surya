import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SolarSystemPhysics, PLANET_DATA } from './physics.js';
import { MOON_DATA } from './moons.js';

// ==================== GLOBALS ====================
let scene, camera, renderer, controls, physics;
let planetMeshes = {}, orbitLines = {}, labelElements = {};
let moonMeshes = {};
let moonParticles = {};
let sunLight, sunLight2, sunLight3, ambientLight, sunGlow, starField;
let nebulaParticles, shootingStars = [];
let starTwinkleData = [];
let asteroidBelt;
let clock = new THREE.Clock();
let showOrbits = true, showLabels = true, showInfo = false;
let selectedPlanet = 'overview';
let speedMultiplier = 1;
let simulationDays = 0;
const SCALE = 12;

// ==================== INIT ====================
function init() {
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x030014, 0.002);

  camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.01, 2000);
  camera.position.set(30, 25, 40);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  document.getElementById('canvas-container').appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 2;
  controls.maxDistance = 500;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.3;

  physics = new SolarSystemPhysics();

  createStarfield();
  createSun();
  createPlanets();
  createAllMoons();
  createOrbitLines();
  createAsteroidBelt();
  setupLighting();
  setupUI();

  // Loading complete
  setTimeout(() => {
    document.getElementById('loading-progress').style.width = '100%';
    setTimeout(() => {
      document.getElementById('loading-screen').classList.add('fade-out');
      document.getElementById('ui-overlay').classList.add('visible');
    }, 600);
  }, 800);

  window.addEventListener('resize', onResize);
  animate();
}

// ==================== STARFIELD (Enhanced) ====================
function createStarfield() {
  // === Layer 1: Main stars (15000) ===
  const count = 15000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  starTwinkleData = [];

  const starColors = [
    [0.7, 0.8, 1.0],   // Blue-white (O/B type)
    [0.9, 0.9, 1.0],   // White (A type)
    [1.0, 1.0, 0.9],   // Yellow-white (F type)
    [1.0, 0.95, 0.7],  // Yellow (G type, like Sun)
    [1.0, 0.8, 0.5],   // Orange (K type)
    [1.0, 0.6, 0.4],   // Red (M type)
  ];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const r = 300 + Math.random() * 700;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = r * Math.cos(phi);

    const sc = starColors[Math.floor(Math.random() * starColors.length)];
    colors[i3] = sc[0]; colors[i3+1] = sc[1]; colors[i3+2] = sc[2];
    sizes[i] = 0.2 + Math.random() * 2.0;
    starTwinkleData.push({
      baseSize: sizes[i],
      speed: 0.5 + Math.random() * 3.0,
      phase: Math.random() * Math.PI * 2,
      intensity: 0.3 + Math.random() * 0.7,
    });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    size: 1.0, vertexColors: true, transparent: true, opacity: 0.95,
    sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  starField = new THREE.Points(geo, mat);
  scene.add(starField);

  // === Layer 2: Nebula clouds ===
  createNebulaClouds();

  // === Layer 3: Shooting star system ===
  createShootingStarSystem();
}

function createNebulaClouds() {
  const nebulaCount = 3000;
  const positions = new Float32Array(nebulaCount * 3);
  const colors = new Float32Array(nebulaCount * 3);

  const nebulaColors = [
    [0.3, 0.1, 0.5],  // Purple
    [0.1, 0.2, 0.5],  // Deep blue
    [0.4, 0.1, 0.3],  // Magenta
    [0.05, 0.3, 0.4], // Teal
    [0.5, 0.2, 0.1],  // Warm orange
  ];

  for (let i = 0; i < nebulaCount; i++) {
    const i3 = i * 3;
    // Cluster nebula in bands (like Milky Way)
    const r = 450 + Math.random() * 400;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.PI / 2 + (Math.random() - 0.5) * 0.6; // concentrated near equator
    positions[i3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.15; // flattened
    positions[i3 + 2] = r * Math.cos(phi);

    const nc = nebulaColors[Math.floor(Math.random() * nebulaColors.length)];
    colors[i3] = nc[0]; colors[i3+1] = nc[1]; colors[i3+2] = nc[2];
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 8, vertexColors: true, transparent: true, opacity: 0.08,
    sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  nebulaParticles = new THREE.Points(geo, mat);
  nebulaParticles.rotation.x = 0.3;
  scene.add(nebulaParticles);
}

function createShootingStarSystem() {
  // Pre-create reusable shooting star meshes
  for (let i = 0; i < 5; i++) {
    const points = [];
    for (let j = 0; j < 20; j++) {
      points.push(new THREE.Vector3(j * 0.8, 0, 0));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const line = new THREE.Line(geo, mat);
    line.visible = false;
    line.userData = { active: false, life: 0, maxLife: 0, speed: 0, dir: new THREE.Vector3() };
    scene.add(line);
    shootingStars.push(line);
  }
}

// ==================== SUN ====================
function createSun() {
  const sunGeo = new THREE.SphereGeometry(3.5, 64, 64);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
  const sun = new THREE.Mesh(sunGeo, sunMat);
  sun.name = 'sun';
  planetMeshes.sun = sun;
  scene.add(sun);

  const glowGeo = new THREE.SphereGeometry(4.2, 32, 32);
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xff8c00, transparent: true, opacity: 0.2, side: THREE.BackSide,
  });
  sunGlow = new THREE.Mesh(glowGeo, glowMat);
  scene.add(sunGlow);

  const coronaGeo = new THREE.SphereGeometry(6, 32, 32);
  const coronaMat = new THREE.MeshBasicMaterial({
    color: 0xff6600, transparent: true, opacity: 0.05, side: THREE.BackSide,
  });
  scene.add(new THREE.Mesh(coronaGeo, coronaMat));

  const flareTexture = createGlowTexture(256, '#ffd700', '#ff4400');
  const flareMat = new THREE.SpriteMaterial({
    map: flareTexture, blending: THREE.AdditiveBlending,
    transparent: true, opacity: 0.6,
  });
  const flare = new THREE.Sprite(flareMat);
  flare.scale.set(18, 18, 1);
  sun.add(flare);
}

function createGlowTexture(size, colorCenter, colorEdge) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
  gradient.addColorStop(0, colorCenter);
  gradient.addColorStop(0.3, colorEdge);
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

// ==================== PLANETS ====================
function createPlanets() {
  const planetKeys = ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','pluto'];

  planetKeys.forEach(key => {
    const data = PLANET_DATA[key];
    const group = new THREE.Group();
    group.name = key;

    const geo = new THREE.SphereGeometry(data.radiusDisplay, 48, 48);
    const mat = new THREE.MeshStandardMaterial({
      color: data.color, emissive: data.emissive, emissiveIntensity: 0.3,
      roughness: 0.7, metalness: 0.1,
    });
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);

    if (data.atmosphere) {
      const atmosGeo = new THREE.SphereGeometry(data.radiusDisplay * data.atmosphere.scale, 32, 32);
      const atmosMat = new THREE.MeshBasicMaterial({
        color: data.atmosphere.color, transparent: true,
        opacity: data.atmosphere.opacity, side: THREE.BackSide,
      });
      group.add(new THREE.Mesh(atmosGeo, atmosMat));
    }

    if (data.rings) {
      const ringGeo = new THREE.RingGeometry(
        data.radiusDisplay * data.rings.innerRadius,
        data.radiusDisplay * data.rings.outerRadius, 128
      );
      const ringMat = new THREE.MeshBasicMaterial({
        color: data.rings.color, transparent: true, opacity: data.rings.opacity,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2.2;
      group.add(ring);
    }

    applyProceduralTexture(mesh, key);

    scene.add(group);
    planetMeshes[key] = group;

    const label = document.createElement('div');
    label.className = 'planet-label-3d';
    label.textContent = data.name;
    label.style.opacity = '1';
    document.getElementById('ui-overlay').appendChild(label);
    labelElements[key] = label;
  });
}

function applyProceduralTexture(mesh, key) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  if (key === 'mercury') {
    // Mercury: Grey surface with rocky crater spots
    ctx.fillStyle = '#8c8882';
    ctx.fillRect(0, 0, 512, 256);
    
    // Add noise texture
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      const opacity = Math.random() * 0.12;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${opacity})` : `rgba(0,0,0,${opacity})`;
      ctx.fillRect(x, y, 1, 1);
    }
    
    // Add craters
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      const r = 2 + Math.random() * 6;
      
      ctx.fillStyle = 'rgba(40,40,40,0.5)';
      ctx.beginPath();
      ctx.arc(x + 1, y + 1, r, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = 'rgba(230,225,210,0.4)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } 
  else if (key === 'venus') {
    // Venus: Creamy thick acid gas atmosphere with subtle horizontal clouds
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#fdf6d8');
    grad.addColorStop(0.3, '#eedba5');
    grad.addColorStop(0.5, '#e5cca3');
    grad.addColorStop(0.7, '#eedba5');
    grad.addColorStop(1, '#fdf6d8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    
    // Soft flowing diagonal wind patterns (acid clouds)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 15; i++) {
      ctx.beginPath();
      const y = Math.random() * 256;
      ctx.moveTo(-50, y);
      ctx.bezierCurveTo(150, y - 40, 350, y + 40, 560, y);
      ctx.stroke();
    }
    
    // Some darker sulfur patches
    for (let i = 0; i < 8; i++) {
      const radGrad = ctx.createRadialGradient(
        Math.random() * 512, Math.random() * 256, 0,
        Math.random() * 512, Math.random() * 256, 40 + Math.random() * 50
      );
      radGrad.addColorStop(0, 'rgba(218, 165, 32, 0.1)');
      radGrad.addColorStop(1, 'rgba(218, 165, 32, 0)');
      ctx.fillStyle = radGrad;
      ctx.fillRect(0, 0, 512, 256);
    }
  } 
  else if (key === 'earth') {
    // Earth: Sapphire blue oceans and green/brown procedural continents
    ctx.fillStyle = '#1b64b3'; // Sapphire ocean
    ctx.fillRect(0, 0, 512, 256);
    
    const lands = [
      { x: 120, y: 100, rx: 70, ry: 50 }, // North America
      { x: 160, y: 170, rx: 50, ry: 60 }, // South America
      { x: 270, y: 100, rx: 90, ry: 40 }, // Eurasia
      { x: 280, y: 160, rx: 60, ry: 50 }, // Africa
      { x: 420, y: 180, rx: 45, ry: 30 }, // Australia
      { x: 256, y: 245, rx: 256, ry: 20 }, // Antarctica
    ];
    
    lands.forEach((l, idx) => {
      if (idx === 5) ctx.fillStyle = '#f8f8ff'; // Antarctica
      else ctx.fillStyle = idx % 2 === 0 ? '#387838' : '#708840';
      
      ctx.beginPath();
      ctx.ellipse(l.x, l.y, l.rx, l.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      
      for (let j = 0; j < 12; j++) {
        ctx.beginPath();
        const sx = l.x + (Math.random() - 0.5) * l.rx * 1.5;
        const sy = l.y + (Math.random() - 0.5) * l.ry * 1.5;
        const sr = 10 + Math.random() * 20;
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    
    // Cloud swirls
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 20; i++) {
      ctx.beginPath();
      const cx = Math.random() * 512;
      const cy = 40 + Math.random() * 170;
      ctx.ellipse(cx, cy, 30 + Math.random() * 50, 6 + Math.random() * 10, Math.random() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } 
  else if (key === 'mars') {
    // Mars: Rusty iron oxide orange-red with darker basalt zones and white polar caps
    ctx.fillStyle = '#c84e3a';
    ctx.fillRect(0, 0, 512, 256);
    
    ctx.fillStyle = '#7a3124';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.ellipse(Math.random() * 512, 128 + (Math.random() - 0.5) * 60, 40 + Math.random() * 60, 20 + Math.random() * 30, Math.random() * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.strokeStyle = 'rgba(224, 110, 80, 0.3)';
    ctx.lineWidth = 6;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      const y = Math.random() * 256;
      ctx.moveTo(-20, y);
      ctx.lineTo(530, y + (Math.random() - 0.5) * 50);
      ctx.stroke();
    }
    
    ctx.fillStyle = '#ffffff';
    // North pole
    ctx.beginPath();
    ctx.arc(256, 0, 45, 0, Math.PI * 2);
    ctx.fill();
    // South pole
    ctx.beginPath();
    ctx.arc(256, 256, 35, 0, Math.PI * 2);
    ctx.fill();
  } 
  else if (key === 'jupiter') {
    // Jupiter: High contrast storm belts and spots
    const colors = [
      '#4e2e1a', '#ebcdac', '#c26f4c', '#fcf6ee', '#994e2a',
      '#e0b98f', '#b85a2d', '#f4ece1', '#874928', '#3f2615'
    ];
    const bandH = 256 / colors.length;
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(0, i * bandH, 512, bandH + 1);
    });
    
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 3;
    for (let y = 10; y < 250; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 10) {
        const dy = Math.sin(x * 0.05 + y) * 3;
        ctx.lineTo(x, y + dy);
      }
      ctx.stroke();
    }
    
    ctx.fillStyle = '#bf311b';
    ctx.beginPath();
    ctx.ellipse(320, 160, 32, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#e0b98f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(320, 160, 38, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
  } 
  else if (key === 'saturn') {
    // Saturn: Muted gas giant butterscotch, horizontal pastel bands
    const colors = [
      '#917c5b', '#eadebe', '#dcc69a', '#f4d5a3', '#eadebe', '#d1b78c', '#eadebe', '#806d4e'
    ];
    const bandH = 256 / colors.length;
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(0, i * bandH, 512, bandH + 1);
    });
    
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(0, Math.random() * 256, 512, 30);
    }
  } 
  else if (key === 'uranus') {
    // Uranus: Pale cyan
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#a5dfdb');
    grad.addColorStop(0.5, '#c5f2ee');
    grad.addColorStop(1, '#a5dfdb');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(0, 100, 512, 56);
  } 
  else if (key === 'neptune') {
    // Neptune: Deep azure/cobalt blue, dark spot, and white methane clouds
    ctx.fillStyle = '#214385';
    ctx.fillRect(0, 0, 512, 256);
    
    ctx.fillStyle = '#173266';
    ctx.fillRect(0, 60, 512, 25);
    ctx.fillRect(0, 160, 512, 30);
    
    ctx.fillStyle = '#0c1b3d';
    ctx.beginPath();
    ctx.ellipse(180, 110, 28, 16, -0.2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(100, 140);
    ctx.bezierCurveTo(180, 145, 250, 135, 330, 142);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(350, 180);
    ctx.bezierCurveTo(400, 182, 450, 178, 500, 180);
    ctx.stroke();
  } 
  else if (key === 'pluto') {
    // Pluto: Sand/light greyish brown, craters, and the white heart
    ctx.fillStyle = '#bfae9e';
    ctx.fillRect(0, 0, 512, 256);
    
    ctx.fillStyle = '#6e513b';
    ctx.beginPath();
    ctx.ellipse(100, 180, 120, 45, 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.ellipse(400, 190, 80, 40, -0.1, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#f5ebd9';
    ctx.beginPath();
    ctx.ellipse(260, 150, 36, 42, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(310, 150, 34, 40, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(250, 175);
    ctx.lineTo(285, 215);
    ctx.lineTo(315, 175);
    ctx.closePath();
    ctx.fill();
    
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      if (x > 220 && x < 350 && y > 100 && y < 220) continue;
      
      const r = 2 + Math.random() * 4;
      ctx.fillStyle = 'rgba(60,40,30,0.4)';
      ctx.beginPath();
      ctx.arc(x + 1, y + 1, r, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  mesh.material.map = texture;
  mesh.material.color.set(0xffffff);
  mesh.material.needsUpdate = true;
}

// ==================== MOONS ====================
function createAllMoons() {
  const planetKeys = ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','pluto'];
  
  planetKeys.forEach(planetKey => {
    const mData = MOON_DATA[planetKey];
    if (!mData || mData.totalCount === 0) return;
    
    moonMeshes[planetKey] = [];
    
    // Create major moons as individual spheres
    mData.majorMoons.forEach((moon, idx) => {
      const moonGroup = new THREE.Group();
      moonGroup.name = `moon_${planetKey}_${moon.nameEN}`;
      
      // Moon sphere
      const geo = new THREE.SphereGeometry(moon.displayRadius, 24, 24);
      const mat = new THREE.MeshStandardMaterial({
        color: moon.color,
        emissive: moon.emissive,
        emissiveIntensity: 0.2,
        roughness: 0.8,
        metalness: 0.05,
      });
      const moonMesh = new THREE.Mesh(geo, mat);
      moonGroup.add(moonMesh);
      
      // Moon orbit ring (thin circle around planet)
      if (showOrbits) {
        const orbitPoints = [];
        const segments = 64;
        const incRad = (moon.inclination || 0) * Math.PI / 180;
        for (let i = 0; i <= segments; i++) {
          const angle = (i / segments) * Math.PI * 2;
          const ox = Math.cos(angle) * moon.orbitRadius;
          const oy = Math.sin(angle) * moon.orbitRadius * Math.sin(incRad);
          const oz = Math.sin(angle) * moon.orbitRadius * Math.cos(incRad);
          orbitPoints.push(new THREE.Vector3(ox, oy, oz));
        }
        const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
        const orbitMat = new THREE.LineBasicMaterial({
          color: moon.color,
          transparent: true,
          opacity: 0.08,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const orbitLine = new THREE.Line(orbitGeo, orbitMat);
        orbitLine.userData.isMoonOrbit = true;
        moonGroup.add(orbitLine);
      }
      
      scene.add(moonGroup);
      
      moonMeshes[planetKey].push({
        group: moonGroup,
        data: moon,
        phaseOffset: idx * 1.618 * Math.PI, // Golden ratio spacing
      });
    });
    
    // Create minor moon particles for gas giants
    if (mData.minorCount > 0 && mData.minorCloudRadius) {
      const count = Math.min(mData.minorCount, 200); // cap for perf
      const positions = new Float32Array(count * 3);
      const cloudInner = mData.minorCloudRadius.inner;
      const cloudOuter = mData.minorCloudRadius.outer;
      
      // Store random orbital params for animation
      const orbitalData = [];
      
      for (let i = 0; i < count; i++) {
        const r = cloudInner + Math.random() * (cloudOuter - cloudInner);
        const angle = Math.random() * Math.PI * 2;
        const inclination = (Math.random() - 0.5) * 0.8; // slight tilt
        const speed = 0.3 + Math.random() * 0.7;
        
        orbitalData.push({ r, angle, inclination, speed });
        
        positions[i * 3] = Math.cos(angle) * r;
        positions[i * 3 + 1] = inclination * r * 0.3;
        positions[i * 3 + 2] = Math.sin(angle) * r;
      }
      
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      
      const planetColor = PLANET_DATA[planetKey]?.color || 0xaaaaaa;
      const mat = new THREE.PointsMaterial({
        size: 0.15,
        color: planetColor,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      });
      
      const particles = new THREE.Points(geo, mat);
      particles.userData.orbitalData = orbitalData;
      scene.add(particles);
      moonParticles[planetKey] = particles;
    }
  });
}

// ==================== ORBIT LINES ====================
function createOrbitLines() {
  const planetKeys = ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','pluto'];
  
  planetKeys.forEach(key => {
    const data = PLANET_DATA[key];
    if (!data.orbit) return;
    
    const points = [];
    const segments = 256;
    for (let i = 0; i <= segments; i++) {
      const day = (i / segments) * data.orbit.orbitalPeriod * 365.25;
      const pos = physics.calculateKeplerianPosition(data.orbit, day);
      points.push(new THREE.Vector3(pos.x * SCALE, pos.z * SCALE, -pos.y * SCALE));
    }
    
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: data.color, transparent: true, opacity: 0.15,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const line = new THREE.Line(geo, mat);
    orbitLines[key] = line;
    scene.add(line);
  });
}

// ==================== ASTEROID BELT ====================
function createAsteroidBelt() {
  const count = 12000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  
  const orbitalData = [];
  
  const innerRadius = 2.1 * SCALE; // ~25.2 scene units
  const outerRadius = 3.3 * SCALE; // ~39.6 scene units
  
  // Grey, carbonaceous, and rocky tones
  const asteroidColors = [
    [0.55, 0.52, 0.50], // S-type rocky grey
    [0.35, 0.33, 0.32], // C-type carbonaceous dark grey
    [0.45, 0.44, 0.42], // Standard grey
    [0.60, 0.58, 0.55], // M-type metallic
    [0.42, 0.39, 0.36], // Brownish rocky
  ];

  for (let i = 0; i < count; i++) {
    // Semi-gaussian distribution around the center of the belt (~2.7 AU)
    const rand = (Math.random() + Math.random() + Math.random()) / 3;
    const r = innerRadius + rand * (outerRadius - innerRadius);
    const angle = Math.random() * Math.PI * 2;
    const height = (Math.random() - 0.5) * 1.5; // Belt thickness
    
    // Orbital speed based on Kepler's 3rd Law (v = C / sqrt(r))
    const speed = 10 / Math.sqrt(r);
    
    orbitalData.push({ r, baseAngle: angle, height, speed });
    
    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = Math.sin(angle) * r;
    
    const color = asteroidColors[Math.floor(Math.random() * asteroidColors.length)];
    colors[i * 3] = color[0];
    colors[i * 3 + 1] = color[1];
    colors[i * 3 + 2] = color[2];
  }
  
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  
  const mat = new THREE.PointsMaterial({
    size: 0.25,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  
  asteroidBelt = new THREE.Points(geo, mat);
  asteroidBelt.userData.orbitalData = orbitalData;
  scene.add(asteroidBelt);
}

// ==================== DYNAMIC LIGHTING ====================
function setupLighting() {
  // Primary sun light - warm white
  sunLight = new THREE.PointLight(0xfff5e0, 2.5, 800);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  // Secondary sun light - orange accent, pulsing
  sunLight2 = new THREE.PointLight(0xff8833, 1.0, 400);
  sunLight2.position.set(0, 0, 0);
  scene.add(sunLight2);

  // Tertiary light - blue fill for dramatic contrast
  sunLight3 = new THREE.PointLight(0x3344ff, 0.3, 600);
  sunLight3.position.set(0, 50, 0);
  scene.add(sunLight3);

  // Ambient - deep space blue tint
  ambientLight = new THREE.AmbientLight(0x0a0a2e, 0.35);
  scene.add(ambientLight);

  // Hemisphere light for subtle sky/ground contrast
  const hemiLight = new THREE.HemisphereLight(0x1a1a4a, 0x080810, 0.15);
  scene.add(hemiLight);
}

// ==================== UI ====================
function setupUI() {
  document.getElementById('btn-toggle-orbits').addEventListener('click', () => {
    showOrbits = !showOrbits;
    document.getElementById('btn-toggle-orbits').classList.toggle('active', showOrbits);
    Object.values(orbitLines).forEach(l => l.visible = showOrbits);
    // Toggle moon orbit lines too
    for (const arr of Object.values(moonMeshes)) {
      arr.forEach(m => {
        m.group.children.forEach(child => {
          if (child.isLine) child.visible = showOrbits;
        });
      });
    }
  });

  document.getElementById('btn-toggle-labels').addEventListener('click', () => {
    showLabels = !showLabels;
    document.getElementById('btn-toggle-labels').classList.toggle('active', showLabels);
    Object.values(labelElements).forEach(l => l.style.display = showLabels ? 'block' : 'none');
  });

  document.getElementById('btn-toggle-info').addEventListener('click', () => {
    showInfo = !showInfo;
    document.getElementById('btn-toggle-info').classList.toggle('active', showInfo);
    document.getElementById('info-panel').classList.toggle('hidden', !showInfo);
    if (showInfo) updateInfoPanel(selectedPlanet === 'overview' ? 'sun' : selectedPlanet);
  });

  document.getElementById('close-info').addEventListener('click', () => {
    showInfo = false;
    document.getElementById('btn-toggle-info').classList.remove('active');
    document.getElementById('info-panel').classList.add('hidden');
  });

  const slider = document.getElementById('speed-slider');
  slider.addEventListener('input', () => {
    const val = parseInt(slider.value);
    if (val === 0) speedMultiplier = 0;
    else if (val <= 25) speedMultiplier = val / 25;
    else if (val <= 50) speedMultiplier = 1 + (val - 25) * 0.36;
    else if (val <= 75) speedMultiplier = 10 + (val - 50) * 1.6;
    else speedMultiplier = 50 + (val - 75) * 6;
    document.getElementById('speed-value').textContent =
      speedMultiplier === 0 ? '⏸' : speedMultiplier < 10 ? speedMultiplier.toFixed(1) + 'x' : Math.round(speedMultiplier) + 'x';
  });

  document.querySelectorAll('.planet-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.planet-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedPlanet = btn.dataset.planet;
      
      if (selectedPlanet === 'overview') {
        controls.target.set(0, 0, 0);
        gsapLerpCamera({ x: 30, y: 25, z: 40 });
        if (showInfo) updateInfoPanel('sun');
      } else {
        focusOnPlanet(selectedPlanet);
        if (showInfo) updateInfoPanel(selectedPlanet);
      }
    });
  });
}

function focusOnPlanet(key) {
  const mesh = planetMeshes[key];
  if (!mesh) return;
  const pos = mesh.position.clone();
  controls.target.copy(pos);
  const data = PLANET_DATA[key];
  const dist = (data.radiusDisplay || 1) * 8;
  gsapLerpCamera({ x: pos.x + dist, y: pos.y + dist * 0.5, z: pos.z + dist });
}

let cameraTarget = null;
function gsapLerpCamera(target) {
  cameraTarget = new THREE.Vector3(target.x, target.y, target.z);
}

function updateInfoPanel(key) {
  const data = PLANET_DATA[key];
  if (!data) return;

  document.getElementById('info-planet-name').textContent = data.name;
  document.getElementById('info-planet-type').textContent = data.type;
  document.getElementById('info-planet-desc').textContent = data.description;

  const icon = document.getElementById('info-planet-icon');
  const colorHex = '#' + new THREE.Color(data.color).getHexString();
  icon.style.background = `radial-gradient(circle at 35% 35%, white, ${colorHex})`;

  const statsEl = document.getElementById('info-stats');
  statsEl.innerHTML = '';
  if (data.stats) {
    for (const [label, value] of Object.entries(data.stats)) {
      const card = document.createElement('div');
      card.className = 'stat-card';
      card.innerHTML = `<div class="stat-label">${label}</div><div class="stat-value">${value}</div>`;
      statsEl.appendChild(card);
    }
  }

  // Add moon list for planets that have moons
  const mData = MOON_DATA[key];
  if (mData && mData.totalCount > 0) {
    const moonCard = document.createElement('div');
    moonCard.className = 'stat-card';
    moonCard.style.gridColumn = '1 / -1';
    const moonNames = mData.majorMoons.map(m => m.name).join(', ');
    const extra = mData.minorCount > 0 ? ` (+${mData.minorCount} bulan kecil)` : '';
    moonCard.innerHTML = `<div class="stat-label">Bulan Utama (Total: ${mData.totalCount})</div><div class="stat-value" style="font-size:0.7rem;line-height:1.5;font-family:var(--font-body)">${moonNames}${extra}</div>`;
    statsEl.appendChild(moonCard);
  }
}

// ==================== ANIMATION ====================
function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  // Physics step
  const dt = speedMultiplier * delta * 60;
  if (speedMultiplier > 0) {
    physics.step(dt);
    simulationDays = physics.getTime();
  }

  // Update planet positions & moons
  const planetKeys = ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','pluto'];
  planetKeys.forEach(key => {
    const pos = physics.getPosition(key);
    const mesh = planetMeshes[key];
    if (mesh && pos) {
      mesh.position.set(pos.x * SCALE, pos.z * SCALE, -pos.y * SCALE);

      const data = PLANET_DATA[key];
      const rotSpeed = data.rotationPeriod ? (Math.PI * 2) / (Math.abs(data.rotationPeriod) * 3600) : 0;
      const direction = data.rotationPeriod < 0 ? -1 : 1;
      if (mesh.children[0]) mesh.children[0].rotation.y += rotSpeed * delta * 500 * direction;

      // Update major moons for this planet
      if (moonMeshes[key]) {
        moonMeshes[key].forEach(moonObj => {
          const moon = moonObj.data;
          const period = moon.period || 1;
          const angularSpeed = (Math.PI * 2) / period; // rad/day
          const angle = angularSpeed * simulationDays + moonObj.phaseOffset;
          const incRad = (moon.inclination || 0) * Math.PI / 180;
          const r = moon.orbitRadius;

          // Moon position relative to planet
          const mx = Math.cos(angle) * r;
          const my = Math.sin(angle) * r * Math.sin(incRad);
          const mz = Math.sin(angle) * r * Math.cos(incRad);

          // Set absolute position: planet pos + offset
          moonObj.group.position.set(
            mesh.position.x + mx,
            mesh.position.y + my,
            mesh.position.z + mz
          );

          // Update orbit ring position to follow planet
          moonObj.group.children.forEach(child => {
            if (child.isLine) {
              child.position.set(
                mesh.position.x - moonObj.group.position.x,
                mesh.position.y - moonObj.group.position.y,
                mesh.position.z - moonObj.group.position.z
              );
            }
          });

          // Self-rotation
          if (moonObj.group.children[0]) {
            moonObj.group.children[0].rotation.y += delta * 0.5;
          }
        });
      }

      // Update minor moon particles
      if (moonParticles[key]) {
        const particles = moonParticles[key];
        particles.position.copy(mesh.position);
        
        // Animate particle orbits
        const posAttr = particles.geometry.attributes.position;
        const orbData = particles.userData.orbitalData;
        if (orbData) {
          for (let i = 0; i < orbData.length; i++) {
            const od = orbData[i];
            const angle = od.angle + simulationDays * od.speed * 0.1;
            posAttr.array[i * 3] = Math.cos(angle) * od.r;
            posAttr.array[i * 3 + 1] = od.inclination * od.r * 0.3;
            posAttr.array[i * 3 + 2] = Math.sin(angle) * od.r;
          }
          posAttr.needsUpdate = true;
        }
      }
    }
  });

  // Sun animation
  const t = Date.now() * 0.001;
  if (planetMeshes.sun) {
    planetMeshes.sun.rotation.y += delta * 0.1;
    const pulse = 1 + Math.sin(t) * 0.03 + Math.sin(t * 2.7) * 0.01;
    planetMeshes.sun.scale.setScalar(pulse);
  }
  if (sunGlow) {
    sunGlow.rotation.y -= delta * 0.05;
    sunGlow.material.opacity = 0.15 + Math.sin(t * 1.5) * 0.06 + Math.sin(t * 3.1) * 0.03;
  }

  // Dynamic lighting pulses
  if (sunLight) {
    sunLight.intensity = 2.5 + Math.sin(t * 0.8) * 0.4;
    sunLight.color.setHSL(0.1 + Math.sin(t * 0.3) * 0.02, 0.6, 0.85);
  }
  if (sunLight2) {
    sunLight2.intensity = 0.8 + Math.sin(t * 1.2 + 1.0) * 0.5;
  }
  if (sunLight3) {
    sunLight3.intensity = 0.2 + Math.sin(t * 0.5 + 2.0) * 0.1;
    sunLight3.position.y = 50 + Math.sin(t * 0.2) * 20;
  }

  // Star twinkling
  if (starField) {
    const sizeAttr = starField.geometry.attributes.size;
    for (let i = 0; i < starTwinkleData.length; i++) {
      const tw = starTwinkleData[i];
      const twinkle = 1.0 + Math.sin(t * tw.speed + tw.phase) * tw.intensity * 0.4;
      sizeAttr.array[i] = tw.baseSize * twinkle;
    }
    sizeAttr.needsUpdate = true;
    starField.rotation.y += delta * 0.003;
  }

  // Nebula slow rotation
  if (nebulaParticles) {
    nebulaParticles.rotation.y += delta * 0.001;
    nebulaParticles.material.opacity = 0.06 + Math.sin(t * 0.15) * 0.02;
  }

  // Shooting stars
  updateShootingStars(delta, t);

  // Asteroid belt rotation
  if (asteroidBelt) {
    const posAttr = asteroidBelt.geometry.attributes.position;
    const orbData = asteroidBelt.userData.orbitalData;
    if (orbData) {
      for (let i = 0; i < orbData.length; i++) {
        const od = orbData[i];
        // Rotate slowly based on physics steps
        const angle = od.baseAngle + simulationDays * od.speed * 0.05;
        posAttr.array[i * 3] = Math.cos(angle) * od.r;
        posAttr.array[i * 3 + 2] = Math.sin(angle) * od.r;
      }
      posAttr.needsUpdate = true;
    }
  }

  // Camera lerp
  if (cameraTarget) {
    camera.position.lerp(cameraTarget, 0.03);
    if (camera.position.distanceTo(cameraTarget) < 0.1) cameraTarget = null;
  }

  // Update labels
  if (showLabels) {
    planetKeys.forEach(key => {
      const label = labelElements[key];
      const mesh = planetMeshes[key];
      if (!label || !mesh) return;
      const pos = mesh.position.clone();
      pos.y += (PLANET_DATA[key].radiusDisplay || 1) + 0.8;
      const screenPos = pos.project(camera);
      if (screenPos.z > 1) { label.style.opacity = '0'; return; }
      const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
      const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;
      label.style.left = x + 'px';
      label.style.top = y + 'px';
      const dist = camera.position.distanceTo(mesh.position);
      label.style.opacity = dist < 200 ? '1' : '0';
    });
  }

  // Track selected planet
  if (selectedPlanet !== 'overview' && planetMeshes[selectedPlanet]) {
    controls.target.lerp(planetMeshes[selectedPlanet].position, 0.05);
  }

  // Update time display
  if (simulationDays > 0) {
    const years = Math.floor(simulationDays / 365.25);
    const days = Math.floor(simulationDays % 365.25);
    document.getElementById('sim-days').textContent =
      years > 0 ? `${years} tahun, ${days} hari` : `Hari ${Math.floor(simulationDays)}`;
  }

  controls.update();
  renderer.render(scene, camera);
}

// ==================== SHOOTING STARS ====================
function updateShootingStars(delta, t) {
  // Random chance to spawn a shooting star
  if (Math.random() < 0.003) {
    const inactive = shootingStars.find(s => !s.userData.active);
    if (inactive) {
      const r = 250 + Math.random() * 200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      inactive.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
      const dir = new THREE.Vector3(
        -0.5 + Math.random(), -0.3 + Math.random() * 0.2, -0.5 + Math.random()
      ).normalize();
      inactive.userData.dir = dir;
      inactive.userData.speed = 80 + Math.random() * 120;
      inactive.userData.life = 0;
      inactive.userData.maxLife = 0.6 + Math.random() * 0.8;
      inactive.userData.active = true;
      inactive.visible = true;
      inactive.lookAt(inactive.position.clone().add(dir));
    }
  }

  shootingStars.forEach(star => {
    if (!star.userData.active) return;
    star.userData.life += delta;
    const progress = star.userData.life / star.userData.maxLife;
    if (progress >= 1) {
      star.userData.active = false;
      star.visible = false;
      star.material.opacity = 0;
      return;
    }
    star.position.addScaledVector(star.userData.dir, star.userData.speed * delta);
    // Fade in then out
    const fade = progress < 0.2 ? progress / 0.2 : 1.0 - (progress - 0.2) / 0.8;
    star.material.opacity = fade * 0.8;
  });
}

// ==================== RESIZE ====================
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ==================== START ====================
let progress = 0;
const progressInterval = setInterval(() => {
  progress += Math.random() * 15;
  if (progress > 90) { clearInterval(progressInterval); progress = 90; }
  document.getElementById('loading-progress').style.width = progress + '%';
}, 200);

init();
