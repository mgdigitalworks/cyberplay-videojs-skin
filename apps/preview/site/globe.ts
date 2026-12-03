import * as THREE from 'three';

/** CyberPlay: continentes azul profundo no interior e ciano neon no litoral. */
type Position = [number, number];
type GeoGeometry = { type: string; coordinates: unknown };
type GeoFeature = { geometry?: GeoGeometry | null };
type GeoCollection = { features?: GeoFeature[] };

const GEOJSON_URL = 'https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson';

export function mountCyberGlobe(element: HTMLElement): () => void {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 5.8;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.className = 'globe-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;';
  element.replaceChildren(renderer.domElement);

  const W = 2048, H = 1024;
  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = W; mapCanvas.height = H;
  const ctx = mapCanvas.getContext('2d');
  if (!ctx) {
    renderer.dispose();
    renderer.domElement.remove();
    return () => {};
  }

  // O oceano é escuro e uniforme; o brilho vem apenas das costas e da atmosfera.
  ctx.fillStyle = '#020d20';
  ctx.fillRect(0, 0, W, H);
  const texture = new THREE.CanvasTexture(mapCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const geometry = new THREE.SphereGeometry(1.55, 128, 96);
  // MeshBasicMaterial preserva as cores do gradiente sem alterar com luzes 3D.
  const material = new THREE.MeshBasicMaterial({ map: texture });
  const sphere = new THREE.Mesh(geometry, material);
  sphere.rotation.set(-0.10, -0.55, -0.06);
  scene.add(sphere);

  const atmosphereGeometry = new THREE.SphereGeometry(1.575, 96, 64);
  const atmosphereMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: { glowColor: { value: new THREE.Color('#00dfff') } },
    vertexShader: `varying vec3 vNormal; varying vec3 vView;
      void main() { vec4 p = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal); vView = normalize(-p.xyz);
        gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 glowColor; varying vec3 vNormal; varying vec3 vView;
      void main() { float f = 1.0 - abs(dot(normalize(vNormal), normalize(vView)));
        float rim = pow(max(f, 0.0), 3.5);
        gl_FragColor = vec4(glowColor, rim * 0.68); }`,
  });
  scene.add(new THREE.Mesh(atmosphereGeometry, atmosphereMaterial));

  // Rede orbital orgânica: duas profundidades e pontos únicos, sem halos duplicados.
  // A rede acompanha a rotação, enquanto o gradiente dos continentes permanece intacto.
  const network = new THREE.Group();
  sphere.add(network);
  let seed = 20261113;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  type OrbitalNode = { direction: THREE.Vector3; radius: number; emphasis: number };
  const nodes: OrbitalNode[] = [];
  const nodeCount = 260;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < nodeCount; i++) {
    const y = Math.max(-0.999, Math.min(0.999,
      1 - 2 * (i + 0.5) / nodeCount + (random() - 0.5) * 0.075));
    const longitude = i * goldenAngle + (random() - 0.5) * 0.65;
    const radial = Math.sqrt(1 - y * y);
    // Aproximadamente um terço dos nós flutua acima da superfície.
    const radius = random() < 0.42 ? 1.66 + random() * 0.14 : 1.605 + random() * 0.035;
    const emphasis = random();
    nodes.push({
      direction: new THREE.Vector3(radial * Math.cos(longitude), y, radial * Math.sin(longitude)),
      radius, emphasis,
    });
  }

  const surfaceSegments: number[] = [];
  const orbitalSegments: number[] = [];
  const connected = new Set<string>();
  const degree = new Uint8Array(nodeCount);
  for (let i = 0; i < nodeCount; i++) {
    const nearby = nodes.map((node, j) => ({
      j, distance: nodes[i].direction.distanceTo(node.direction),
    })).filter(item => item.j !== i && item.distance < 0.43)
      .sort((a, b) => a.distance - b.distance);
    const maxDegree = nodes[i].radius > 1.65 ? 2 : 3;
    for (const { j, distance } of nearby) {
      if (degree[i] >= maxDegree) break;
      if (degree[j] >= (nodes[j].radius > 1.65 ? 2 : 3)) continue;
      if (distance < 0.09 || random() < 0.34) continue;
      const key = `${Math.min(i, j)}-${Math.max(i, j)}`;
      if (connected.has(key)) continue;
      connected.add(key);
      degree[i]++; degree[j]++;
      const orbital = nodes[i].radius > 1.65 || nodes[j].radius > 1.65;
      const target = orbital ? orbitalSegments : surfaceSegments;
      // Curvas curtas, acompanhando a esfera em vez de cruzar o seu interior.
      const steps = 5;
      for (let k = 0; k < steps; k++) {
        const t0 = k / steps, t1 = (k + 1) / steps;
        const at = (t: number) => nodes[i].direction.clone()
          .lerp(nodes[j].direction, t).normalize()
          .multiplyScalar(nodes[i].radius * (1 - t) + nodes[j].radius * t);
        const p = at(t0), q = at(t1);
        target.push(p.x, p.y, p.z, q.x, q.y, q.z);
      }
    }
  }

  const createLines = (segments: number[], opacity: number) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(segments, 3));
    const material = new THREE.LineBasicMaterial({
      color: 0x36cfff, transparent: true, opacity,
      depthTest: true, depthWrite: false,
    });
    network.add(new THREE.LineSegments(geometry, material));
    return { geometry, material };
  };
  const surfaceLines = createLines(surfaceSegments, 0.29);
  const orbitalLines = createLines(orbitalSegments, 0.31);

  // Sprite suave: centro branco-ciano bem definido, halo curto e transparente.
  // Cada nó continua sendo renderizado uma única vez, sem círculos duplicados.
  const dotCanvas = document.createElement('canvas');
  dotCanvas.width = dotCanvas.height = 64;
  const dotCtx = dotCanvas.getContext('2d');
  if (dotCtx) {
    const gradient = dotCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.16, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.29, 'rgba(220,252,255,0.94)');
    gradient.addColorStop(0.65, 'rgba(78,223,255,0.29)');
    gradient.addColorStop(1, 'rgba(0,208,255,0)');
    dotCtx.fillStyle = gradient;
    dotCtx.fillRect(0, 0, 64, 64);
  }
  const dotTexture = new THREE.CanvasTexture(dotCanvas);
  dotTexture.colorSpace = THREE.SRGBColorSpace;

  // Três intensidades, mas cada nó aparece uma única vez.
  const pointLayers: { geometry: THREE.BufferGeometry; material: THREE.PointsMaterial }[] = [];
  for (let layer = 0; layer < 3; layer++) {
    const positions: number[] = [];
    const colors: number[] = [];
    for (const node of nodes) {
      const category = node.emphasis < 0.17 ? 2 : node.emphasis < 0.49 ? 1 : 0;
      if (category !== layer) continue;
      const p = node.direction.clone().multiplyScalar(node.radius + 0.008);
      positions.push(p.x, p.y, p.z);
      const color = new THREE.Color(layer === 2 ? '#f0ffff' : layer === 1 ? '#8df5ff' : '#27c9ef');
      colors.push(color.r, color.g, color.b);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      map: dotTexture, vertexColors: true, size: [0.105, 0.16, 0.225][layer],
      sizeAttenuation: true, transparent: true, opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthTest: true, depthWrite: false,
    });
    network.add(new THREE.Points(geometry, material));
    pointLayers.push({ geometry, material });
  }

  // Estrelas orbitais: brilhos em duas profundidades, distribuídos de modo
  // irregular, para criar a sensação de uma constelação ao redor da Terra.
  // Mantemos os pontos em um único grupo que acompanha a rotação.
  const starPositions: number[] = [];
  const starColors: number[] = [];
  const starCount = 85;
  for (let i = 0; i < starCount; i++) {
    const y = random() * 2 - 1;
    const a = random() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    const distance = 1.67 + random() * 0.21;
    starPositions.push(Math.cos(a) * r * distance, y * distance, Math.sin(a) * r * distance);
    const tint = new THREE.Color(random() < 0.24 ? '#ffffff' : '#6ceaff');
    starColors.push(tint.r, tint.g, tint.b);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  starGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
  const starMaterial = new THREE.PointsMaterial({
    map: dotTexture, vertexColors: true, size: 0.13, sizeAttenuation: true,
    transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending,
    depthTest: true, depthWrite: false,
  });
  network.add(new THREE.Points(starGeometry, starMaterial));

  const controller = new AbortController();
  let disposed = false;

  // Máscara em resolução reduzida para calcular distância à costa rapidamente.
  const MW = 1024, MH = 512;
  const mask = document.createElement('canvas');
  mask.width = MW; mask.height = MH;
  const mctx = mask.getContext('2d', { willReadFrequently: true });

  const paintGeography = (data: GeoCollection) => {
    if (!mctx || disposed) return;
    mctx.clearRect(0, 0, MW, MH);
    mctx.fillStyle = '#ffffff';

    const ringPath = (ring: Position[], shift: number) => {
      if (!ring.length) return;
      // Desenrola longitudes para evitar polígonos cruzando o mapa na linha ±180°.
      let previous = ring[0][0];
      let longitude = previous;
      ring.forEach(([lon, lat], i) => {
        if (i > 0) {
          let delta = lon - previous;
          if (delta > 180) delta -= 360;
          if (delta < -180) delta += 360;
          longitude += delta;
        }
        const x = ((longitude + 180) / 360 + shift) * MW;
        const y = ((90 - lat) / 180) * MH;
        if (i === 0) mctx.moveTo(x, y); else mctx.lineTo(x, y);
        previous = lon;
      });
      mctx.closePath();
    };
    const polygon = (rings: Position[][]) => {
      for (const shift of [-1, 0, 1]) {
        mctx.beginPath();
        rings.forEach(r => ringPath(r, shift));
        mctx.fill('evenodd');
      }
    };
    data.features?.forEach(feature => {
      const g = feature.geometry;
      if (!g) return;
      if (g.type === 'Polygon') polygon(g.coordinates as Position[][]);
      if (g.type === 'MultiPolygon') (g.coordinates as Position[][][]).forEach(polygon);
    });

    const pixels = mctx.getImageData(0, 0, MW, MH).data;
    const size = MW * MH;
    const land = new Uint8Array(size);
    for (let i = 0; i < size; i++) land[i] = pixels[i * 4 + 3] > 127 ? 1 : 0;

    // Distância aproximada ao oceano: propagação em oito direções (chamfer).
    const dist = new Float32Array(size);
    const INF = 10000;
    for (let y = 0; y < MH; y++) {
      for (let x = 0; x < MW; x++) {
        const i = y * MW + x;
        if (!land[i]) { dist[i] = 0; continue; }
        let d = INF;
        if (x > 0) d = Math.min(d, dist[i - 1] + 1);
        if (y > 0) {
          d = Math.min(d, dist[i - MW] + 1);
          if (x > 0) d = Math.min(d, dist[i - MW - 1] + 1.4142);
          if (x + 1 < MW) d = Math.min(d, dist[i - MW + 1] + 1.4142);
        }
        dist[i] = d;
      }
    }
    for (let y = MH - 1; y >= 0; y--) {
      for (let x = MW - 1; x >= 0; x--) {
        const i = y * MW + x;
        if (!land[i]) continue;
        let d = dist[i];
        if (x + 1 < MW) d = Math.min(d, dist[i + 1] + 1);
        if (y + 1 < MH) {
          d = Math.min(d, dist[i + MW] + 1);
          if (x > 0) d = Math.min(d, dist[i + MW - 1] + 1.4142);
          if (x + 1 < MW) d = Math.min(d, dist[i + MW + 1] + 1.4142);
        }
        dist[i] = d;
      }
    }

    const out = mctx.createImageData(MW, MH);
    const ocean = [2, 13, 32];
    const interior = [3, 45, 78];
    const coast = [28, 250, 255];
    const mix = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
    const smooth = (t: number) => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); };
    for (let i = 0; i < size; i++) {
      const p = i * 4;
      if (!land[i]) {
        out.data[p] = ocean[0]; out.data[p + 1] = ocean[1]; out.data[p + 2] = ocean[2];
      } else {
        // Neon mais intenso, preservando exatamente a largura de 14 px do gradiente.
        const glow = Math.pow(1 - smooth(dist[i] / 14), 0.82);
        out.data[p] = mix(interior[0], coast[0], glow);
        out.data[p + 1] = mix(interior[1], coast[1], glow);
        out.data[p + 2] = mix(interior[2], coast[2], glow);
      }
      out.data[p + 3] = 255;
    }
    mctx.putImageData(out, 0, 0);
    // Escala suave da textura para a resolução final do mapa.
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(mask, 0, 0, W, H);
    texture.needsUpdate = true;
  };

  fetch(GEOJSON_URL, { signal: controller.signal })
    .then(response => {
      if (!response.ok) throw new Error(`GeoJSON HTTP ${response.status}`);
      return response.json() as Promise<GeoCollection>;
    })
    .then(paintGeography)
    .catch(error => {
      if (!disposed && !controller.signal.aborted) console.error('CyberPlay: falha ao carregar continentes.', error);
    });

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const resize = () => {
    const { width, height } = element.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  resize();

  let frame = 0;
  let previous = 0;
  const draw = (now: number) => {
    if (disposed) return;
    if (previous && !motion.matches) {
      sphere.rotation.y += Math.min((now - previous) / 1000, 0.05) * 0.13;
    }
    previous = now;
    // Oscilação sutil: não altera a largura do neon nem a geometria da rede.
    if (!motion.matches) {
      starMaterial.opacity = 0.83 + 0.10 * Math.sin(now * 0.00085);
      pointLayers[2].material.opacity = 0.90 + 0.08 * Math.sin(now * 0.0011 + 1.4);
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  return () => {
    disposed = true;
    controller.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    surfaceLines.geometry.dispose();
    surfaceLines.material.dispose();
    orbitalLines.geometry.dispose();
    orbitalLines.material.dispose();
    pointLayers.forEach(layer => { layer.geometry.dispose(); layer.material.dispose(); });
    starGeometry.dispose();
    starMaterial.dispose();
    dotTexture.dispose();
    geometry.dispose();
    material.dispose();
    texture.dispose();
    atmosphereGeometry.dispose();
    atmosphereMaterial.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
