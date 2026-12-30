import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// ============================================================
// CONFIG-DRIVEN THREE.JS VIRTUAL GALLERY ENGINE
// Everything (metadata, stations, artworks, lighting, video,
// camera tours) is driven by ./gallery.config.json
// ============================================================

const CONFIG_URL = new URLSearchParams(window.location.search).get('config') || './gallery.config.json';

async function loadConfig() {
  const res = await fetch(CONFIG_URL);
  if (!res.ok) throw new Error(`Failed to load ${CONFIG_URL}: HTTP ${res.status}`);
  return res.json();
}

function createEntranceBrandTexture(sign = {}, accent = '#c44b2f') {
  const c = document.createElement('canvas');
  c.width = 1600;
  c.height = 900;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#141211';
  ctx.fillRect(0, 0, 1600, 900);

  ctx.strokeStyle = '#f3ede4';
  ctx.lineWidth = 4;
  ctx.strokeRect(120, 130, 56, 132);
  ctx.strokeRect(202, 130, 56, 132);
  ctx.fillStyle = accent;
  ctx.fillRect(185, 118, 8, 156);
  ctx.fillRect(181, 206, 16, 22);

  ctx.fillStyle = accent;
  ctx.fillRect(120, 310, 1360, 2);

  ctx.fillStyle = '#d86649';
  ctx.font = '700 28px "Segoe UI", sans-serif';
  ctx.fillText(sign.eyebrow || '', 300, 178);

  ctx.fillStyle = '#faf6ef';
  ctx.font = '400 106px "Times New Roman", serif';
  ctx.fillText(sign.title || 'GALLERY', 296, 266);

  ctx.fillStyle = '#e0d7cb';
  ctx.font = 'italic 36px "Times New Roman", serif';
  ctx.fillText(sign.quoteLine1 || '', 120, 415);
  ctx.fillText(sign.quoteLine2 || '', 120, 472);

  ctx.fillStyle = '#c4b8aa';
  ctx.font = '600 26px "Segoe UI", sans-serif';
  ctx.fillText(sign.statesLine || '', 120, 595);

  ctx.fillStyle = '#8f8479';
  ctx.font = '400 24px "Segoe UI", sans-serif';
  ctx.fillText(sign.creditLine1 || '', 120, 745);
  ctx.fillText(sign.creditLine2 || '', 120, 790);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.anisotropy = 4;
  return tex;
}

function createDryStoneWallTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9a9288';
  ctx.fillRect(0, 0, 1024, 1024);

  let y = 0;
  let row = 0;
  while (y < 1024) {
    const h = 48 + ((row * 29) % 44);
    let x = (row % 2) * -65;
    while (x < 1024) {
      const w = 135 + ((x + row * 47) & 127);
      const tone = 136 + ((row * 17 + x * 7) % 34);
      ctx.fillStyle = `rgb(${tone}, ${tone - 5}, ${tone - 11})`;
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
      ctx.strokeStyle = 'rgba(42, 37, 33, 0.34)';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      x += w;
    }
    y += h;
    row++;
  }

  for (let i = 0; i < 20000; i++) {
    const gx = Math.random() * 1024;
    const gy = Math.random() * 1024;
    const v = 90 + Math.floor(Math.random() * 90);
    ctx.fillStyle = `rgba(${v},${v - 4},${v - 8},0.16)`;
    ctx.fillRect(gx, gy, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 2.0);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createVAPortalSignTexture(sign = {}, accent = '#c44b2f') {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#121010';
  ctx.fillRect(0, 0, 768, 192);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 768, 6);
  ctx.fillRect(0, 186, 768, 6);
  ctx.fillStyle = '#d86649';
  ctx.font = '700 28px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(sign.eyebrow || '', 384, 72);
  ctx.fillStyle = '#faf6ef';
  ctx.font = '400 44px "Times New Roman", serif';
  ctx.fillText(sign.title || '', 384, 138);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function hydrateUI(cfg) {
  const m = cfg.meta || {};
  document.title = m.pageTitle || m.title || '3D Virtual Gallery';
  document.getElementById('welcome-eyebrow').textContent = m.eyebrow || '';
  document.getElementById('welcome-title').textContent = m.title || 'GALLERY';
  document.getElementById('welcome-quote').textContent = m.quote || '';
  document.getElementById('enter-btn-label').textContent = m.enterButton || 'ENTER EXHIBITION';
  document.getElementById('top-brand-title').textContent = m.title || 'GALLERY';
  document.getElementById('controls-hint').textContent = m.controlsHint || '';
  document.getElementById('minimap-title').textContent = m.minimapTitle || 'FLOOR PLAN';

  const statesWrap = document.getElementById('welcome-states');
  statesWrap.innerHTML = (m.states || [])
    .map((s) => `<span>${s}</span>`)
    .join('<i>·</i>');

  const metaWrap = document.getElementById('welcome-meta');
  metaWrap.innerHTML = `<span>${m.footerLine1 || ''}</span><span>${m.footerLine2 || ''}</span>`;

  // About modal
  const ab = m.about || {};
  document.getElementById('about-eyebrow').textContent = ab.eyebrow || 'STATEMENT';
  document.getElementById('about-heading').textContent = ab.heading || m.title || '';
  document.getElementById('about-lead').textContent = ab.lead || '';
  document.getElementById('about-body').innerHTML = ab.body || '';
  document.getElementById('about-states').innerHTML = (ab.states || [])
    .map((st) => `<div><strong>${st.title}</strong><span>${st.desc}</span></div>`)
    .join('');
  const photo = document.getElementById('about-author-photo');
  if (ab.authorPhoto) {
    photo.src = ab.authorPhoto;
  } else {
    photo.style.display = 'none';
  }
  document.getElementById('about-author-role').textContent = ab.authorRole || '';
  document.getElementById('about-author-name').textContent = ab.authorName || '';
  document.getElementById('about-author-bio').innerHTML = ab.authorBio || '';

  // Station dock buttons
  const dockPills = document.getElementById('dock-pills');
  dockPills.innerHTML = (cfg.stations || [])
    .map(
      (st, idx) =>
        `<button class="station-btn${idx === 0 ? ' active' : ''}" data-station="${st.key}">
          <span class="st-num">${st.num}</span>
          <span class="st-name">${st.label}</span>
        </button>`
    )
    .join('');

  // Media elements
  const vaVideo = document.getElementById('va01-video');
  if (cfg.media?.videoUrl) vaVideo.src = cfg.media.videoUrl;
  const ambientAudio = document.getElementById('ambient-audio');
  if (cfg.media?.ambientAudioUrl) ambientAudio.src = cfg.media.ambientAudioUrl;
  ambientAudio.volume = cfg.media?.ambientVolume ?? 0.42;
}

async function init() {
  const barFill = document.getElementById('loading-bar-fill');
  const loadStatus = document.getElementById('loading-status');
  const enterBtn = document.getElementById('enter-btn');

  let cfg;
  try {
    cfg = await loadConfig();
  } catch (err) {
    console.error(err);
    loadStatus.textContent = `Could not load ${CONFIG_URL}. Serve over HTTP (not file://).`;
    return;
  }

  hydrateUI(cfg);

  const STATIONS = {};
  const stationOrder = [];
  (cfg.stations || []).forEach((st) => {
    STATIONS[st.key] = {
      badge: st.badge,
      pos: new THREE.Vector3(...st.pos),
      lookAt: new THREE.Vector3(...st.lookAt),
    };
    stationOrder.push(st.key);
  });
  const ARTWORKS = cfg.artworks || [];
  const brand = cfg.brand || {};
  const modelCfg = cfg.model || {};
  const worldW = modelCfg.worldSize?.width ?? 25.0;
  const worldD = modelCfg.worldSize?.depth ?? 20.0;
  const bounds = modelCfg.bounds || { minX: 0.45, maxX: worldW - 0.7, minZ: -(worldD - 0.8), maxZ: -0.55, minY: 1.32, maxY: 2.2 };

  // Scene & Renderer
  const container = document.getElementById('canvas-container');
  const scene = new THREE.Scene();
  const bgColor = brand.backgroundColor || '#141211';
  scene.background = new THREE.Color(bgColor);
  scene.fog = new THREE.FogExp2(bgColor, brand.fogDensity ?? 0.0085);

  const overviewStation = STATIONS[stationOrder[0]] || {
    pos: new THREE.Vector3(0.55, 1.62, -2.25),
    lookAt: new THREE.Vector3(4.2, 1.54, -3.5),
    badge: 'OVERVIEW',
  };

  const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.08, 95);
  camera.position.copy(overviewStation.pos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Lighting rig from JSON
  const L = cfg.lighting || {};
  const hemi = L.hemi || { sky: '#f2eae0', ground: '#585048', intensity: 0.88 };
  scene.add(new THREE.HemisphereLight(hemi.sky, hemi.ground, hemi.intensity));

  if (L.keyDir) {
    const dirLight = new THREE.DirectionalLight(L.keyDir.color, L.keyDir.intensity);
    dirLight.position.set(...L.keyDir.pos);
    scene.add(dirLight);
  }
  if (L.fillDir) {
    const fillDir = new THREE.DirectionalLight(L.fillDir.color, L.fillDir.intensity);
    fillDir.position.set(...L.fillDir.pos);
    scene.add(fillDir);
  }
  (L.spotlights || []).forEach((s) => {
    const sp = new THREE.SpotLight(s.color || '#ffe8cc', s.intensity ?? 15, s.dist ?? 12, s.angle ?? 0.68, 0.92, 1.5);
    sp.position.set(...s.pos);
    sp.target.position.set(...s.target);
    scene.add(sp);
    scene.add(sp.target);
  });
  (L.pointLights || []).forEach((p) => {
    const pl = new THREE.PointLight(p.color || '#ffe2c2', p.intensity ?? 3, p.dist ?? 6, p.decay ?? 1.4);
    pl.position.set(...p.pos);
    scene.add(pl);
  });

  // Floor plane for click-to-teleport
  const teleportFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(worldW + 1, worldD + 1),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  teleportFloor.rotation.x = -Math.PI / 2;
  teleportFloor.position.set(worldW * 0.5, 0.01, -worldD * 0.5);
  scene.add(teleportFloor);

  // Optional Video Art Screen
  const vaVideo = document.getElementById('va01-video');
  if (cfg.media?.videoUrl && cfg.media?.videoScreen) {
    const vaTexture = new THREE.VideoTexture(vaVideo);
    vaTexture.colorSpace = THREE.SRGBColorSpace;
    vaTexture.flipY = true;
    vaTexture.minFilter = THREE.LinearFilter;
    vaTexture.magFilter = THREE.LinearFilter;

    const vs = cfg.media.videoScreen;
    const vaScreenPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(vs.width, vs.height),
      new THREE.MeshBasicMaterial({ map: vaTexture })
    );
    vaScreenPlane.position.set(...vs.pos);
    scene.add(vaScreenPlane);
  }

  // Optional Portal Sign
  if (brand.portalSign && cfg.media?.portalSign) {
    const ps = cfg.media.portalSign;
    const vaPortalSign = new THREE.Mesh(
      new THREE.PlaneGeometry(ps.width, ps.height),
      new THREE.MeshBasicMaterial({ map: createVAPortalSignTexture(brand.portalSign, brand.accentColor), side: THREE.DoubleSide })
    );
    vaPortalSign.position.set(...ps.pos);
    vaPortalSign.rotation.y = ps.rotY ?? Math.PI;
    scene.add(vaPortalSign);
  }

  // Load Draco GLB
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(modelCfg.dracoDecoderPath || './lib/draco/');
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  const texLoader = new THREE.TextureLoader();
  const textureOverrides = {};
  Object.entries(modelCfg.artworkTextureOverrides || {}).forEach(([key, url]) => {
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = false;
    t.anisotropy = 4;
    textureOverrides[key.toUpperCase()] = t;
  });

  const entranceBrandTex = createEntranceBrandTexture(brand.entranceSign, brand.accentColor);
  const dryStoneWallTex = createDryStoneWallTexture();
  const hiddenPatterns = (modelCfg.hiddenMeshPatterns || []).map((p) => p.toUpperCase());
  const meshPatches = modelCfg.meshPatches || [];
  const wallOccluders = [];

  gltfLoader.load(
    modelCfg.url,
    (gltf) => {
      const root = gltf.scene;
      root.traverse((child) => {
        const nu = (child.name || '').toUpperCase();

        if (hiddenPatterns.some((pat) => nu.includes(pat))) {
          child.visible = false;
          return;
        }

        meshPatches.forEach((patch) => {
          const hit =
            (patch.matchExact && nu === patch.matchExact.toUpperCase()) ||
            (patch.matchIncludes && nu.includes(patch.matchIncludes.toUpperCase()));
          if (hit) {
            if (patch.scaleX) child.scale.x *= patch.scaleX;
            if (patch.addX) child.position.x += patch.addX;
            if (patch.addY) child.position.y += patch.addY;
            if (patch.addZ) child.position.z += patch.addZ;
          }
        });

        if (!child.isMesh) return;
        if (nu.includes('WALL')) wallOccluders.push(child);

        if (nu.includes('WALL_CURVED_S')) {
          child.material = new THREE.MeshStandardMaterial({
            map: dryStoneWallTex,
            bumpMap: dryStoneWallTex,
            bumpScale: 0.018,
            roughness: 0.9,
            metalness: 0.02,
          });
          return;
        }

        if (nu.includes('SIGN_TITLE_01')) {
          child.position.x -= 0.02;
          child.material = new THREE.MeshBasicMaterial({ map: entranceBrandTex, side: THREE.DoubleSide });
          return;
        }

        if (nu.includes('CAN_LIGHT')) {
          child.material = new THREE.MeshStandardMaterial({ color: '#22201e', roughness: 0.6, metalness: 0.3 });
          const box = new THREE.Box3().setFromObject(child);
          const bc = new THREE.Vector3();
          box.getCenter(bc);
          const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.042, 10, 10),
            new THREE.MeshBasicMaterial({ color: '#fff3d6' })
          );
          bulb.position.set(bc.x, box.min.y + 0.01, bc.z);
          scene.add(bulb);
          return;
        }

        const overrideKey = Object.keys(textureOverrides).find((k) => nu === k || nu.startsWith(k));
        if (overrideKey) {
          child.material = new THREE.MeshStandardMaterial({
            map: textureOverrides[overrideKey],
            roughness: 0.88,
            metalness: 0.0,
          });
          child.geometry.computeVertexNormals();
        } else if (/^(W-\d|D0[12])/.test(nu)) {
          if (nu.startsWith('W-11')) child.position.y += 0.42;
          const oldMats = Array.isArray(child.material) ? child.material : [child.material];
          const baseMap = oldMats.find((m) => m && m.map)?.map || null;
          if (baseMap) {
            child.material = new THREE.MeshStandardMaterial({ map: baseMap, roughness: 0.88, metalness: 0.0 });
            child.geometry.computeVertexNormals();
          }
        } else if (nu === 'VA-01' || nu.includes('VA-01_MESH') || nu.includes('VA-01_SCREEN')) {
          child.material = new THREE.MeshBasicMaterial({ color: '#080808' });
        } else if (nu.includes('SCENO_IA01') || nu.includes('ORGANZA')) {
          child.position.z -= 0.15;
          child.material = new THREE.MeshPhysicalMaterial({
            color: '#f2eadf',
            transparent: true,
            opacity: 0.24,
            roughness: 0.45,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
        } else if (child.material) {
          const isSculpture =
            /^(B0[1-6]|C0[1-4]|MESH_C0)/.test(nu) ||
            nu.includes('LECH_TRUC') ||
            nu.includes('PHAN_MANH') ||
            nu.includes('LOI_DO') ||
            nu.includes('XOI_MON') ||
            nu.includes('SONG_THE') ||
            nu.includes('NEN');
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if (m && m.isMeshStandardMaterial) {
              m.envMapIntensity = 0.5;
              if (isSculpture) {
                m.metalness = 0.0;
                m.metalnessMap = null;
                m.roughness = 0.72;
                m.color.set('#ffffff');
                if (nu.includes('B01') || nu.includes('LECH_TRUC')) {
                  m.emissive = new THREE.Color('#241d18');
                  m.emissiveIntensity = 0.55;
                }
                m.needsUpdate = true;
              }
            }
          });
        }
      });

      scene.add(root);
      barFill.style.width = '100%';
      loadStatus.textContent = '3D gallery ready.';
      enterBtn.disabled = false;
    },
    (xhr) => {
      if (xhr.lengthComputable) {
        const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
        barFill.style.width = `${pct}%`;
        loadStatus.textContent = `Loading 3D scene… ${pct}%`;
      }
    },
    (err) => {
      console.error('GLB load failed:', err);
      loadStatus.textContent = 'Failed to load 3D model. Serve over HTTP (not file://).';
    }
  );

  // Teleport ring & Camera controller
  const teleportRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.26, 32),
    new THREE.MeshBasicMaterial({ color: '#f3ede4', side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
  );
  teleportRing.rotation.x = -Math.PI / 2;
  teleportRing.position.y = 0.03;
  teleportRing.visible = false;
  scene.add(teleportRing);

  const teleportInnerDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.06, 20),
    new THREE.MeshBasicMaterial({ color: brand.accentColor || '#c44b2f', side: THREE.DoubleSide })
  );
  teleportInnerDot.rotation.x = -Math.PI / 2;
  teleportInnerDot.position.y = 0.032;
  teleportRing.add(teleportInnerDot);

  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  const camPos = overviewStation.pos.clone();
  const targetPos = overviewStation.pos.clone();

  function setLookAt(fromVec, toVec) {
    const dir = toVec.clone().sub(fromVec).normalize();
    targetYaw = Math.atan2(-dir.x, -dir.z);
    targetPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.75, 0.75));
  }
  setLookAt(overviewStation.pos, overviewStation.lookAt);
  yaw = targetYaw;
  pitch = targetPitch;

  function clampRoomPosition(v) {
    v.x = THREE.MathUtils.clamp(v.x, bounds.minX, bounds.maxX);
    v.z = THREE.MathUtils.clamp(v.z, bounds.minZ, bounds.maxZ);
    v.y = THREE.MathUtils.clamp(v.y, bounds.minY, bounds.maxY);
    return v;
  }

  function goToView(pos, lookAt, stationKey = null) {
    targetPos.copy(pos);
    setLookAt(pos, lookAt);
    if (stationKey) updateStationUI(stationKey);
  }

  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let movedDist = 0;
  let hasEntered = false;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (!hasEntered) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    movedDist = 0;
    stopAutoTour();
  });

  window.addEventListener('pointermove', (e) => {
    if (!hasEntered) return;
    if (isDragging) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      movedDist += Math.hypot(dx, dy);
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      targetYaw -= dx * 0.0042;
      targetPitch = THREE.MathUtils.clamp(targetPitch - dy * 0.0036, -0.68, 0.68);
      teleportRing.visible = false;
      return;
    }

    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObject(teleportFloor);
    if (hits.length > 0) {
      const pt = hits[0].point;
      if (pt.x > bounds.minX && pt.x < bounds.maxX && pt.z > bounds.minZ && pt.z < bounds.maxZ) {
        teleportRing.position.set(pt.x, 0.03, pt.z);
        teleportRing.visible = true;
      } else {
        teleportRing.visible = false;
      }
    } else {
      teleportRing.visible = false;
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (!hasEntered || movedDist > 6) return;

    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);

    const floorHits = raycaster.intersectObject(teleportFloor);
    if (floorHits.length > 0) {
      const pt = floorHits[0].point;
      targetPos.set(pt.x, 1.56, pt.z);
      clampRoomPosition(targetPos);
    }
  });

  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Escape') {
      closeDrawer();
      document.getElementById('about-modal').classList.add('hidden');
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  // Projected 3D Artwork Pins & Drawer
  const pinsLayer = document.getElementById('pins-layer');
  const pinElements = [];

  ARTWORKS.forEach((art, index) => {
    const el = document.createElement('div');
    el.className = 'art-pin';
    el.innerHTML = `<div class="art-pin-dot"></div><div class="art-pin-label"><strong>${art.id}</strong> · ${art.title}</div>`;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      stopAutoTour();
      selectArtwork(index);
    });
    pinsLayer.appendChild(el);
    pinElements.push({ el, art, worldPos: new THREE.Vector3(...art.pinPos), occluded: false });
  });

  let currentArtIndex = -1;
  const drawer = document.getElementById('artwork-drawer');

  function selectArtwork(index) {
    if (ARTWORKS.length === 0) return;
    currentArtIndex = (index + ARTWORKS.length) % ARTWORKS.length;
    const art = ARTWORKS[currentArtIndex];

    goToView(new THREE.Vector3(...art.viewPos), new THREE.Vector3(...art.lookAt), art.station);

    document.getElementById('dw-id').textContent = art.id;
    document.getElementById('dw-state').textContent = art.state || '';
    document.getElementById('dw-title').textContent = art.title;
    document.getElementById('dw-subtitle').textContent = art.stationLabel || '';
    document.getElementById('dw-material').textContent = art.material || '—';
    document.getElementById('dw-dims').textContent = art.dims || '—';
    document.getElementById('dw-practice').textContent = art.practice || '—';
    document.getElementById('dw-desc').textContent = art.desc || '';
    document.getElementById('dw-quote').textContent = art.quote || '';
    document.getElementById('dw-counter').textContent = `${currentArtIndex + 1} / ${ARTWORKS.length}`;

    const thumbWrap = document.getElementById('dw-thumb-wrap');
    const thumbImg = document.getElementById('dw-thumb');
    if (art.thumb) {
      thumbImg.src = art.thumb;
      thumbWrap.classList.remove('hidden');
    } else {
      thumbWrap.classList.add('hidden');
    }

    const vaCtrls = document.getElementById('dw-video-controls');
    if (art.isVideo) {
      vaCtrls.classList.remove('hidden');
      vaVideo.play().catch(() => {});
    } else {
      vaCtrls.classList.add('hidden');
    }

    pinElements.forEach((p, i) => p.el.classList.toggle('active', i === currentArtIndex));
    drawer.classList.remove('drawer-closed');
  }

  function closeDrawer() {
    drawer.classList.add('drawer-closed');
    pinElements.forEach((p) => p.el.classList.remove('active'));
    currentArtIndex = -1;
  }

  document.getElementById('drawer-close').addEventListener('click', closeDrawer);
  document.getElementById('dw-prev').addEventListener('click', () => selectArtwork(currentArtIndex - 1));
  document.getElementById('dw-next').addEventListener('click', () => selectArtwork(currentArtIndex + 1));

  const btnVaPlay = document.getElementById('btn-va-play');
  const btnVaMute = document.getElementById('btn-va-mute');
  btnVaPlay.addEventListener('click', () => {
    if (vaVideo.paused) {
      vaVideo.play();
      btnVaPlay.textContent = '⏸ Pause Video';
    } else {
      vaVideo.pause();
      btnVaPlay.textContent = '▶ Play Video';
    }
  });
  btnVaMute.addEventListener('click', () => {
    vaVideo.muted = !vaVideo.muted;
    btnVaMute.textContent = vaVideo.muted ? '🔇 Video Audio: Off' : '🔊 Video Audio: On';
  });

  // Station dock & Auto-tour
  const zoneBadge = document.getElementById('active-zone-badge');
  const stationButtons = document.querySelectorAll('.station-btn');
  zoneBadge.textContent = overviewStation.badge;

  function updateStationUI(stationKey) {
    const st = STATIONS[stationKey];
    if (!st) return;
    zoneBadge.textContent = st.badge;
    stationButtons.forEach((b) => b.classList.toggle('active', b.dataset.station === stationKey));
  }

  stationButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAutoTour();
      const key = btn.dataset.station;
      const st = STATIONS[key];
      if (!st) return;
      goToView(st.pos, st.lookAt, key);
      if (key === stationOrder[stationOrder.length - 1]) vaVideo.play().catch(() => {});
    });
  });

  document.getElementById('btn-home').addEventListener('click', () => {
    stopAutoTour();
    closeDrawer();
    goToView(overviewStation.pos, overviewStation.lookAt, stationOrder[0]);
  });

  let autoTourActive = false;
  let autoTourTimer = null;
  let autoTourStep = 0;
  const btnAutoTour = document.getElementById('btn-autotour');

  function stopAutoTour() {
    if (!autoTourActive) return;
    autoTourActive = false;
    clearInterval(autoTourTimer);
    btnAutoTour.classList.remove('active');
    btnAutoTour.textContent = '▶ Auto Tour';
  }

  btnAutoTour.addEventListener('click', () => {
    if (autoTourActive) {
      stopAutoTour();
      return;
    }
    autoTourActive = true;
    closeDrawer();
    btnAutoTour.classList.add('active');
    btnAutoTour.textContent = '⏸ Stop Tour';
    autoTourStep = 1;
    const runStep = () => {
      const key = stationOrder[autoTourStep % stationOrder.length];
      const st = STATIONS[key];
      if (st) goToView(st.pos, st.lookAt, key);
      autoTourStep++;
    };
    runStep();
    autoTourTimer = setInterval(runStep, 7000);
  });

  // Ambient Audio
  const ambientAudio = document.getElementById('ambient-audio');
  const btnAudio = document.getElementById('btn-audio');
  let audioPlaying = false;

  function toggleAudio(forceOn = null) {
    if (!cfg.media?.ambientAudioUrl) return;
    const next = forceOn !== null ? forceOn : !audioPlaying;
    if (next) {
      ambientAudio.play().then(() => {
        audioPlaying = true;
        btnAudio.classList.add('active');
        btnAudio.textContent = '♪ Audio: On';
      }).catch(() => {});
    } else {
      ambientAudio.pause();
      audioPlaying = false;
      btnAudio.classList.remove('active');
      btnAudio.textContent = '♪ Audio: Off';
    }
  }
  btnAudio.addEventListener('click', () => toggleAudio());

  document.getElementById('btn-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  const aboutModal = document.getElementById('about-modal');
  document.getElementById('btn-info').addEventListener('click', () => aboutModal.classList.remove('hidden'));
  document.getElementById('modal-close').addEventListener('click', () => aboutModal.classList.add('hidden'));
  aboutModal.addEventListener('click', (e) => { if (e.target === aboutModal) aboutModal.classList.add('hidden'); });

  enterBtn.addEventListener('click', () => {
    hasEntered = true;
    document.getElementById('welcome-overlay').classList.add('fade-out');
    document.getElementById('top-bar').classList.remove('hidden');
    document.getElementById('station-dock').classList.remove('hidden');
    document.getElementById('minimap-box').classList.remove('hidden');
    if (cfg.media?.videoUrl) vaVideo.play().catch(() => {});
    toggleAudio(true);
  });

  // 2D Interactive Mini-Map
  const mmCanvas = document.getElementById('minimap-canvas');
  const mmCtx = mmCanvas.getContext('2d');
  const mmCoords = document.getElementById('minimap-coords');

  function worldToMap(x, z) {
    const mx = (x / worldW) * (mmCanvas.width - 20) + 10;
    const my = ((z + worldD) / worldD) * (mmCanvas.height - 20) + 10;
    return [mx, my];
  }

  mmCanvas.addEventListener('click', (e) => {
    const rect = mmCanvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left - 10) / (mmCanvas.width - 20)) * worldW;
    const wz = ((e.clientY - rect.top - 10) / (mmCanvas.height - 20)) * worldD - worldD;
    stopAutoTour();
    targetPos.set(wx, 1.56, wz);
    clampRoomPosition(targetPos);
  });

  function drawMiniMap() {
    mmCtx.fillStyle = '#141211';
    mmCtx.fillRect(0, 0, mmCanvas.width, mmCanvas.height);

    mmCtx.strokeStyle = 'rgba(243,237,228,0.28)';
    mmCtx.lineWidth = 1.5;
    mmCtx.strokeRect(10, 10, mmCanvas.width - 20, mmCanvas.height - 20);

    ARTWORKS.forEach((a, i) => {
      const [ax, ay] = worldToMap(a.pinPos[0], a.pinPos[2]);
      mmCtx.fillStyle = i === currentArtIndex ? '#ff7d5c' : 'rgba(243,237,228,0.58)';
      mmCtx.beginPath();
      mmCtx.arc(ax, ay, i === currentArtIndex ? 3.2 : 2.1, 0, Math.PI * 2);
      mmCtx.fill();
    });

    const [px, py] = worldToMap(camera.position.x, camera.position.z);
    mmCtx.save();
    mmCtx.translate(px, py);
    mmCtx.rotate(-yaw);
    mmCtx.fillStyle = 'rgba(196,75,47,0.38)';
    mmCtx.beginPath();
    mmCtx.moveTo(0, 0);
    mmCtx.arc(0, 0, 18, -Math.PI / 2 - 0.45, -Math.PI / 2 + 0.45);
    mmCtx.closePath();
    mmCtx.fill();
    mmCtx.restore();

    mmCtx.fillStyle = '#e65a3a';
    mmCtx.beginPath();
    mmCtx.arc(px, py, 4, 0, Math.PI * 2);
    mmCtx.fill();
    mmCtx.strokeStyle = '#fff';
    mmCtx.lineWidth = 1.2;
    mmCtx.stroke();

    mmCoords.textContent = `${camera.position.x.toFixed(1)}m, ${Math.abs(camera.position.z).toFixed(1)}m`;
  }

  // Main Render Loop (smart FPS pacing for thin-and-light laptops)
  const clock = new THREE.Clock();
  const projVec = new THREE.Vector3();
  const sharedPinRay = new THREE.Raycaster();
  const tmpDir = new THREE.Vector3();
  const darkroom = modelCfg.darkroomBounds || null;
  let lastOccludeCheck = 0;
  let lastRenderTime = 0;
  const isDirectorMode = new URLSearchParams(window.location.search).get('tour') === 'director';

  function animate(now = 0) {
    requestAnimationFrame(animate);

    const isMoving =
      isDragging ||
      camPos.distanceToSquared(targetPos) > 0.0004 ||
      Math.abs(targetYaw - yaw) > 0.002 ||
      Math.abs(targetPitch - pitch) > 0.002 ||
      Object.values(keys).some(Boolean);
    const minInterval = isDirectorMode ? 16 : isMoving ? 32 : 55;
    if (now - lastRenderTime < minInterval) return;
    lastRenderTime = now;

    const dt = Math.min(clock.getDelta(), 0.06);
    const elapsed = clock.elapsedTime;

    if (hasEntered) {
      const speed = 4.6 * dt;
      const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      let moved = false;
      if (keys['KeyW'] || keys['ArrowUp']) { targetPos.addScaledVector(forward, speed); moved = true; }
      if (keys['KeyS'] || keys['ArrowDown']) { targetPos.addScaledVector(forward, -speed); moved = true; }
      if (keys['KeyA'] || keys['ArrowLeft']) { targetPos.addScaledVector(right, -speed); moved = true; }
      if (keys['KeyD'] || keys['ArrowRight']) { targetPos.addScaledVector(right, speed); moved = true; }
      if (moved) {
        stopAutoTour();
        clampRoomPosition(targetPos);
      }
    } else {
      targetYaw = -Math.PI * 0.34 + Math.sin(elapsed * 0.2) * 0.08;
    }

    if (window.__directorUpdate) window.__directorUpdate(dt);

    camPos.lerp(targetPos, Math.min(1, dt * 8.5));
    let yawDiff = targetYaw - yaw;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    yaw += yawDiff * Math.min(1, dt * 9.5);
    pitch += (targetPitch - pitch) * Math.min(1, dt * 9.5);

    camera.position.copy(camPos);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    if (hasEntered) {
      const runOcclude = now - lastOccludeCheck > 120;
      if (runOcclude) lastOccludeCheck = now;
      const inDarkroom =
        darkroom &&
        camera.position.x > darkroom.minX &&
        camera.position.x < darkroom.maxX &&
        camera.position.z > darkroom.minZ;

      pinElements.forEach((p) => {
        projVec.copy(p.worldPos).project(camera);
        const inFront = projVec.z < 1.0 && projVec.z > -1.0;
        const dist = camera.position.distanceTo(p.worldPos);
        const blockedByDarkroom =
          darkroom && (inDarkroom ? p.art.id !== darkroom.videoId : p.art.id === darkroom.videoId && dist > 4.5);

        if (runOcclude && inFront && dist < 15.5 && !blockedByDarkroom && wallOccluders.length > 0) {
          tmpDir.copy(p.worldPos).sub(camera.position).normalize();
          sharedPinRay.set(camera.position, tmpDir);
          sharedPinRay.far = Math.max(0.2, dist - 0.35);
          p.occluded = sharedPinRay.intersectObjects(wallOccluders, false).length > 0;
        }

        if (inFront && dist < 15.5 && !blockedByDarkroom && !p.occluded) {
          p.el.style.left = `${(projVec.x * 0.5 + 0.5) * window.innerWidth}px`;
          p.el.style.top = `${(-projVec.y * 0.5 + 0.5) * window.innerHeight}px`;
          p.el.style.opacity = dist > 11.5 ? '0.55' : '1';
          p.el.style.pointerEvents = 'auto';
        } else {
          p.el.style.opacity = '0';
          p.el.style.pointerEvents = 'none';
        }
      });
      drawMiniMap();
    } else {
      pinElements.forEach((p) => { p.el.style.opacity = '0'; });
    }

    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();

  // Optional Director 360-Orbit Tour (?tour=director)
  const DIRECTOR_STEPS = cfg.directorTour || [];
  if (isDirectorMode && DIRECTOR_STEPS.length > 0) {
    const findArtIdx = (id) => ARTWORKS.findIndex((a) => a.id === id);
    let dStep = -1;
    let dTime = 0;
    let dStarted = false;

    const setLookAtTarget = (fromPos, lookVec) => {
      const dx = lookVec.x - fromPos.x;
      const dy = lookVec.y - fromPos.y;
      const dz = lookVec.z - fromPos.z;
      targetYaw = Math.atan2(-dx, -dz);
      targetPitch = Math.max(-0.65, Math.min(0.65, Math.atan2(dy, Math.hypot(dx, dz) || 0.001)));
    };

    const enterStep = (idx) => {
      if (idx >= DIRECTOR_STEPS.length) {
        window.__directorDone = true;
        return;
      }
      dStep = idx;
      dTime = 0;
      const st = DIRECTOR_STEPS[dStep];
      if (st.type === 'overview') {
        closeDrawer();
        goToView(new THREE.Vector3(...st.pos), new THREE.Vector3(...st.lookAt), stationOrder[0]);
      } else {
        const aIdx = findArtIdx(st.id);
        if (aIdx >= 0) selectArtwork(aIdx);
      }
    };

    const waitReady = setInterval(() => {
      if (!enterBtn.disabled) {
        clearInterval(waitReady);
        enterBtn.click();
        toggleAudio(false);
        dStarted = true;
        enterStep(0);
      }
    }, 200);

    window.__directorUpdate = (dt) => {
      if (!dStarted || dStep < 0 || dStep >= DIRECTOR_STEPS.length) return;
      dTime += dt;
      const st = DIRECTOR_STEPS[dStep];
      const u = Math.min(1, dTime / st.dur);

      if (st.type === 'overview') {
        const p = new THREE.Vector3(st.pos[0] + u * 2.2, st.pos[1], st.pos[2] + Math.sin(u * Math.PI) * 1.2);
        const lk = new THREE.Vector3(st.lookAt[0], st.lookAt[1], st.lookAt[2] + (u - 0.5) * 3.0);
        targetPos.copy(p);
        setLookAtTarget(p, lk);
      } else if (st.type === 'orbit') {
        const aIdx = findArtIdx(st.id);
        if (aIdx >= 0) {
          const center = new THREE.Vector3(...ARTWORKS[aIdx].lookAt);
          const orbitFrac = Math.max(0, (dTime - 1.5) / Math.max(1.0, st.dur - 1.5));
          const ease = orbitFrac < 0.5 ? 2 * orbitFrac * orbitFrac : 1 - Math.pow(-2 * orbitFrac + 2, 2) / 2;
          const ang = st.startAng + ease * Math.PI * 2 * (st.turns || 1.0);
          const p = new THREE.Vector3(
            THREE.MathUtils.clamp(center.x + Math.cos(ang) * st.radius, bounds.minX, bounds.maxX),
            st.height,
            THREE.MathUtils.clamp(center.z + Math.sin(ang) * st.radius, bounds.minZ, bounds.maxZ)
          );
          targetPos.copy(p);
          setLookAtTarget(p, center);
        }
      } else if (st.type === 'art') {
        const aIdx = findArtIdx(st.id);
        if (aIdx >= 0 && dTime > 1.4) {
          const art = ARTWORKS[aIdx];
          const base = new THREE.Vector3(...art.viewPos);
          const center = new THREE.Vector3(...art.lookAt);
          const phase = ((dTime - 1.4) / Math.max(1.0, st.dur - 1.4)) * Math.PI - Math.PI / 2;
          const p = new THREE.Vector3(
            base.x + (st.arcX || 0) * Math.sin(phase),
            base.y,
            base.z + (st.arcZ || 0) * Math.sin(phase)
          );
          targetPos.copy(p);
          setLookAtTarget(p, center);
        }
      }
      if (dTime >= st.dur) enterStep(dStep + 1);
    };
  }
}

init();
