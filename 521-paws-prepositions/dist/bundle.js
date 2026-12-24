// src/main.ts
import * as THREE3 from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// ../opt/pillowfort/web-kit/platform.ts
var HOST_STORAGE_TIMEOUT_MS = 2e3;
var timedOutStorages = /* @__PURE__ */ new WeakSet();
function getPillowfort() {
  return globalThis.pillowfort;
}
function callHostStorage(storage, fn) {
  if (timedOutStorages.has(storage)) {
    return Promise.reject(new Error("Host storage timed out"));
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      timedOutStorages.add(storage);
      console.warn(
        "[web-kit] host storage timed out; falling back to localStorage for this session."
      );
      reject(new Error("Host storage timed out"));
    }, HOST_STORAGE_TIMEOUT_MS);
    Promise.resolve().then(fn).then(
      (value) => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          resolve(value);
        }
      },
      (err) => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          reject(err);
        }
      }
    );
  });
}
function readLocalStorage(key, defaultValue) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (raw === null || raw === void 0) return defaultValue;
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}
function writeLocalStorage(key, value) {
  try {
    if (value === void 0) {
      globalThis.localStorage?.removeItem(key);
      return;
    }
    const serialized = JSON.stringify(value);
    if (serialized !== void 0) {
      globalThis.localStorage?.setItem(key, serialized);
    }
  } catch {
  }
}
async function loadState(key, defaultValue) {
  const storage = getPillowfort()?.storage;
  if (storage?.get) {
    try {
      const value = await callHostStorage(
        storage,
        () => storage.get(key, defaultValue)
      );
      return value === null || value === void 0 ? defaultValue : value;
    } catch {
    }
  }
  return readLocalStorage(key, defaultValue);
}
async function saveState(key, value) {
  const storage = getPillowfort()?.storage;
  if (storage?.set) {
    try {
      return await callHostStorage(storage, () => storage.set(key, value));
    } catch {
    }
  }
  writeLocalStorage(key, value);
  return value;
}

// ../opt/pillowfort/web-kit/audio.ts
function clamp01(v) {
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
}
async function readSavedMute(key) {
  const val = await loadState(key, null);
  return typeof val === "boolean" ? val : null;
}
function writeSavedMute(key, muted) {
  void saveState(key, muted);
}
function createAudio(options = {}) {
  let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
  let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
  let muted = Boolean(options.muted ?? false);
  const muteStorageKey = options.muteStorageKey;
  const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
  const now = options.now ?? (() => performance.now());
  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let sfxGain = null;
  let disposed = false;
  let muteExplicitlySet = false;
  const rawBytes = /* @__PURE__ */ new Map();
  const decoded = /* @__PURE__ */ new Map();
  const pendingLoads = /* @__PURE__ */ new Map();
  const registeredKeys = /* @__PURE__ */ new Set();
  const pendingDecodes = /* @__PURE__ */ new Map();
  const lastSfxAt = /* @__PURE__ */ new Map();
  let currentBgm = null;
  let pendingBgm = null;
  let loadingBgmKey = null;
  let bgmGeneration = 0;
  if (muteStorageKey) {
    void readSavedMute(muteStorageKey).then((saved) => {
      if (!disposed && !muteExplicitlySet && saved !== null) {
        muted = saved;
        syncGains();
      }
    });
  }
  function syncGains() {
    if (masterGain) masterGain.gain.value = muted ? 0 : 1;
    if (bgmGain) bgmGain.gain.value = bgmVolume;
    if (sfxGain) sfxGain.gain.value = sfxVolume;
  }
  function ensureContext() {
    if (disposed) return null;
    if (ctx) return ctx;
    const ctor = options.createContext ?? (() => {
      const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!AudioCtx) throw new Error("AudioContext unavailable");
      return new AudioCtx();
    });
    try {
      ctx = ctor();
      masterGain = ctx.createGain();
      bgmGain = ctx.createGain();
      sfxGain = ctx.createGain();
      bgmGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
      syncGains();
      return ctx;
    } catch {
      ctx = null;
      return null;
    }
  }
  async function fetchBytes(url) {
    try {
      const res = await fetch(String(url));
      if (!res.ok) return null;
      return await res.arrayBuffer();
    } catch {
      return null;
    }
  }
  async function resolveBuffer(keyOrUrl) {
    if (disposed) return null;
    const cached = decoded.get(keyOrUrl);
    if (cached) return cached;
    const inflight = pendingDecodes.get(keyOrUrl);
    if (inflight) return inflight;
    const task = (async () => {
      try {
        const pendingLoad = pendingLoads.get(keyOrUrl);
        if (pendingLoad) {
          await pendingLoad;
          if (disposed) return null;
          const afterLoad = decoded.get(keyOrUrl);
          if (afterLoad) return afterLoad;
        }
        const audioCtx = ensureContext();
        if (!audioCtx) return null;
        let bytes = rawBytes.get(keyOrUrl);
        if (!bytes) {
          if (registeredKeys.has(keyOrUrl)) return null;
          const fetched = await fetchBytes(keyOrUrl);
          if (!fetched || disposed) return null;
          bytes = fetched;
        }
        const buf = await audioCtx.decodeAudioData(bytes.slice(0));
        if (disposed) return null;
        rawBytes.delete(keyOrUrl);
        decoded.set(keyOrUrl, buf);
        return buf;
      } catch {
        rawBytes.delete(keyOrUrl);
        return null;
      } finally {
        pendingDecodes.delete(keyOrUrl);
      }
    })();
    pendingDecodes.set(keyOrUrl, task);
    return task;
  }
  function stopBgm(fadeMs = 0) {
    bgmGeneration++;
    pendingBgm = null;
    loadingBgmKey = null;
    if (!currentBgm) return;
    const active = currentBgm;
    currentBgm = null;
    try {
      if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
        const t = ctx.currentTime;
        active.gain.gain.cancelScheduledValues?.(t);
        active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
        active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
        active.source.stop(t + fadeMs / 1e3);
      } else {
        active.source.stop();
      }
    } catch {
    }
  }
  function startBgmNow(key, opts, gen) {
    loadingBgmKey = key;
    void resolveBuffer(key).then((buffer) => {
      if (gen === bgmGeneration && loadingBgmKey === key) {
        loadingBgmKey = null;
      }
      if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
        return;
      }
      if (ctx.state === "suspended") {
        pendingBgm = { key, opts };
        return;
      }
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      const targetVol = clamp01(opts.volume ?? 1);
      source.buffer = buffer;
      source.loop = opts.loop ?? true;
      source.connect(gain);
      gain.connect(bgmGain);
      const fadeMs = Math.max(0, opts.fadeMs ?? 0);
      if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
        const t = ctx.currentTime;
        gain.gain.setValueAtTime?.(0, t);
        gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
      } else {
        gain.gain.value = targetVol;
      }
      source.onended = () => {
        if (currentBgm?.source === source) {
          currentBgm = null;
        }
      };
      source.start();
      currentBgm = { key, source, gain };
    });
  }
  function playBgm(keyOrUrl, opts = {}) {
    if (disposed) return;
    if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
    stopBgm(opts.fadeMs ?? 0);
    const gen = ++bgmGeneration;
    const audioCtx = ensureContext();
    if (!audioCtx || audioCtx.state === "suspended") {
      pendingBgm = { key: keyOrUrl, opts };
      return;
    }
    startBgmNow(keyOrUrl, opts, gen);
  }
  async function unlock() {
    if (disposed) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") {
      try {
        await audioCtx.resume();
      } catch {
        return;
      }
    }
    if (audioCtx.state === "running") {
      abort.abort();
      if (pendingBgm && !disposed) {
        const { key, opts } = pendingBgm;
        pendingBgm = null;
        startBgmNow(key, opts, bgmGeneration);
      }
    }
  }
  const abort = new AbortController();
  const win = globalThis.window;
  if (win?.addEventListener) {
    const onGesture = () => {
      void unlock();
    };
    win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
    win.addEventListener("keydown", onGesture, { signal: abort.signal });
  }
  return {
    get context() {
      return ctx;
    },
    get bgmGain() {
      return bgmGain;
    },
    get sfxGain() {
      return sfxGain;
    },
    unlock,
    async load(tracks) {
      if (disposed) return { loaded: [], failed: Object.keys(tracks) };
      const loaded = [];
      const failed = [];
      await Promise.all(
        Object.entries(tracks).map(([key, url]) => {
          registeredKeys.add(key);
          const task = (async () => {
            const bytes = await fetchBytes(url);
            if (!bytes || disposed) {
              failed.push(key);
              return;
            }
            if (ctx) {
              try {
                const buf = await ctx.decodeAudioData(bytes.slice(0));
                if (disposed) {
                  failed.push(key);
                  return;
                }
                decoded.set(key, buf);
                loaded.push(key);
                return;
              } catch {
                failed.push(key);
                return;
              }
            }
            rawBytes.set(key, bytes);
            loaded.push(key);
          })();
          const tracked = task.finally(() => {
            if (pendingLoads.get(key) === tracked) {
              pendingLoads.delete(key);
            }
          });
          pendingLoads.set(key, tracked);
          return tracked;
        })
      );
      return { loaded, failed };
    },
    playBgm,
    stopBgm,
    playSfx(keyOrUrl, opts = {}) {
      if (disposed || muted) return;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
      const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
      const t = now();
      const prev = lastSfxAt.get(keyOrUrl);
      if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
      lastSfxAt.set(keyOrUrl, t);
      void resolveBuffer(keyOrUrl).then((buffer) => {
        if (disposed || muted || !buffer || !ctx || !sfxGain) return;
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        const baseRate = opts.rate ?? 1;
        const jitter = opts.jitter ?? 0;
        if (source.playbackRate) {
          source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
        }
        gain.gain.value = clamp01(opts.volume ?? 1);
        source.connect(gain);
        gain.connect(sfxGain);
        source.start();
      });
    },
    setMuted(next) {
      muteExplicitlySet = true;
      muted = Boolean(next);
      syncGains();
      if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
    },
    toggleMute() {
      muteExplicitlySet = true;
      muted = !muted;
      syncGains();
      if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      return muted;
    },
    isMuted: () => muted,
    setBgmVolume(volume) {
      bgmVolume = clamp01(volume);
      syncGains();
    },
    setSfxVolume(volume) {
      sfxVolume = clamp01(volume);
      syncGains();
    },
    dispose() {
      disposed = true;
      stopBgm();
      abort.abort();
      const toClose = ctx;
      ctx = null;
      masterGain = null;
      bgmGain = null;
      sfxGain = null;
      void toClose?.close?.().catch(() => {
      });
    }
  };
}

// src/audio.ts
var CozyAudio = class {
  mgr;
  loaded = false;
  bgmStarted = false;
  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.68,
      muteStorageKey: "paws_prepositions_muted",
      defaultSfxMinGapMs: 45
    });
  }
  async init() {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: "assets/audio/bgm_cozy.mp3",
      click: "assets/audio/click.wav",
      snap: "assets/audio/snap.wav",
      meow: "assets/audio/cat_meow.wav",
      purr: "assets/audio/cat_purr.wav",
      success: "assets/audio/success.wav",
      hint: "assets/audio/hint.wav",
      time: "assets/audio/time_shift.wav"
    });
  }
  unlockAndStartBgm() {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }
  playClick() {
    this.mgr.playSfx("click", { volume: 0.55, jitter: 0.08 });
  }
  playSnap() {
    this.mgr.playSfx("snap", { volume: 0.72, jitter: 0.06 });
  }
  playMeow() {
    this.mgr.playSfx("meow", { volume: 0.65, jitter: 0.05 });
  }
  playPurr() {
    this.mgr.playSfx("purr", { volume: 0.7 });
  }
  playSuccess() {
    this.mgr.playSfx("success", { volume: 0.75 });
  }
  playHint() {
    this.mgr.playSfx("hint", { volume: 0.62 });
  }
  playTimeShift() {
    this.mgr.playSfx("time", { volume: 0.55 });
  }
  toggleMute() {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }
  isMuted() {
    return this.mgr.isMuted();
  }
};

// src/diorama.ts
import * as THREE from "three";
function createContactShadowDecal(radius = 0.42) {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    uniforms: { uOpacity: { value: 0.42 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float alpha = (1.0 - smoothstep(0.18, 1.0, d)) * uOpacity;
        gl_FragColor = vec4(0.12, 0.07, 0.05, alpha);
      }
    `
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.015;
  mesh.renderOrder = 2;
  return mesh;
}
function buildDioramaEnvironment(scene) {
  const root = new THREE.Group();
  root.name = "DioramaRoom";
  scene.add(root);
  const texLoader = new THREE.TextureLoader();
  const woodTex = texLoader.load("assets/textures/wood_floor.jpg");
  woodTex.colorSpace = THREE.SRGBColorSpace;
  woodTex.wrapS = THREE.RepeatWrapping;
  woodTex.wrapT = THREE.RepeatWrapping;
  woodTex.repeat.set(3, 3);
  const wallTex = texLoader.load("assets/textures/wallpaper.jpg");
  wallTex.colorSpace = THREE.SRGBColorSpace;
  wallTex.wrapS = THREE.RepeatWrapping;
  wallTex.wrapT = THREE.RepeatWrapping;
  wallTex.repeat.set(2.5, 1.4);
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uZenith: { value: new THREE.Color("#6ca8e8") },
      uHorizon: { value: new THREE.Color("#fde5c4") },
      uGround: { value: new THREE.Color("#c8a88a") },
      uNightFactor: { value: 0 },
      uTime: { value: 0 }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform float uNightFactor;
      uniform float uTime;
      varying vec3 vDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      void main() {
        float h = clamp(vDir.y, -1.0, 1.0);
        vec3 col = h >= 0.0
          ? mix(uHorizon, uZenith, pow(max(h, 1e-4), 0.55))
          : mix(uHorizon, uGround, pow(max(-h, 1e-4), 0.45));

        // Crisp twinkling stars appear as uNightFactor rises
        if (uNightFactor > 0.15 && h > -0.25) {
          vec3 grid = floor(vDir * 64.0);
          float r = hash(grid);
          if (r > 0.972) {
            float twinkle = 0.6 + 0.4 * sin(uTime * (2.4 + r * 4.5) + r * 62.0);
            float starAlpha = smoothstep(0.15, 0.78, uNightFactor) * twinkle;
            col += vec3(1.0, 0.97, 0.85) * starAlpha * 1.1;
          }
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(42, 32, 24), skyMaterial);
  scene.add(skyDome);
  const oakDarkMat = new THREE.MeshStandardMaterial({ color: "#6b4428", roughness: 0.62 });
  const oakTrimMat = new THREE.MeshStandardMaterial({ color: "#9c6b40", roughness: 0.55 });
  const floorMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.52, metalness: 0.02 });
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.78 });
  const wainscotMat = new THREE.MeshStandardMaterial({ color: "#efe3cf", roughness: 0.72 });
  const outerWallMat = new THREE.MeshStandardMaterial({ color: "#7a5236", roughness: 0.68 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.42, 6.3), oakDarkMat);
  plinth.position.set(0, -0.22, 0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  root.add(plinth);
  const brassMat = new THREE.MeshStandardMaterial({ color: "#d8ab4a", roughness: 0.3, metalness: 0.82 });
  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(6.38, 0.07, 6.38), brassMat);
  baseTrim.position.set(0, -0.39, 0);
  root.add(baseTrim);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.06, 5.8), floorMat);
  floor.position.set(0, -0.03, 0);
  floor.receiveShadow = true;
  root.add(floor);
  const rugGeo = new THREE.CylinderGeometry(1.75, 1.78, 0.024, 36);
  const rugMat = new THREE.MeshStandardMaterial({ color: "#d9b991", roughness: 0.92 });
  const rug = new THREE.Mesh(rugGeo, rugMat);
  rug.position.set(0, 0.012, 0.15);
  rug.scale.set(1.15, 1, 0.88);
  rug.receiveShadow = true;
  root.add(rug);
  const rugRing = new THREE.Mesh(
    new THREE.RingGeometry(1.32, 1.54, 36),
    new THREE.MeshStandardMaterial({ color: "#b86c4b", roughness: 0.92, side: THREE.DoubleSide })
  );
  rugRing.rotation.x = -Math.PI / 2;
  rugRing.position.set(0, 0.026, 0.15);
  rugRing.scale.set(1.15, 0.88, 1);
  rugRing.receiveShadow = true;
  root.add(rugRing);
  const riverRug = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.022, 5.2),
    new THREE.MeshStandardMaterial({ color: "#6ba8bd", roughness: 0.78 })
  );
  riverRug.position.set(0, 0.014, 0);
  riverRug.receiveShadow = true;
  riverRug.visible = false;
  root.add(riverRug);
  const wallH = 3.05;
  const wallT = 0.22;
  const backWallGroup = new THREE.Group();
  backWallGroup.position.set(0, 0, -2.9);
  root.add(backWallGroup);
  const backParts = [
    [-2.25, wallH / 2, 1.5, wallH, wallT],
    // left
    [1.45, wallH / 2, 3.1, wallH, wallT],
    // right
    [-0.8, 0.525, 1.4, 1.05, wallT],
    // under window
    [-0.8, 2.75, 1.4, 0.6, wallT]
    // above window
  ];
  for (const [px, py, w, h, d2] of backParts) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d2), [
      outerWallMat,
      outerWallMat,
      outerWallMat,
      outerWallMat,
      wallMat,
      outerWallMat
    ]);
    m.position.set(px, py, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    backWallGroup.add(m);
  }
  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(5.82, 0.76, 0.04), wainscotMat);
  backWainscot.position.set(0, 0.38, 0.12);
  backWainscot.receiveShadow = true;
  backWallGroup.add(backWainscot);
  const backTopTrim = new THREE.Mesh(new THREE.BoxGeometry(6.04, 0.1, 0.28), oakTrimMat);
  backTopTrim.position.set(0, wallH + 0.04, 0);
  backWallGroup.add(backTopTrim);
  const winX = -0.8;
  const winY = 1.75;
  const winFrameTop = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.09, 0.28), oakTrimMat);
  winFrameTop.position.set(winX, 2.46, 0.02);
  backWallGroup.add(winFrameTop);
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.1, 0.34), oakTrimMat);
  winSill.position.set(winX, 1.04, 0.05);
  backWallGroup.add(winSill);
  const winMullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.38, 0.08), oakTrimMat);
  winMullionV.position.set(winX, winY, 0.03);
  backWallGroup.add(winMullionV);
  const winMullionH = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.06, 0.08), oakTrimMat);
  winMullionH.position.set(winX, winY, 0.03);
  backWallGroup.add(winMullionH);
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: "#fff6de",
    emissive: new THREE.Color("#ffe8b3"),
    emissiveIntensity: 0.85,
    roughness: 0.2,
    transparent: true,
    opacity: 0.38
  });
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.38), windowGlowMat);
  winPane.position.set(winX, winY, 0);
  backWallGroup.add(winPane);
  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: "#ffe9b8",
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const sunbeam = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 3.2), sunbeamMat);
  sunbeam.position.set(winX + 0.55, 1.15, -1.55);
  sunbeam.rotation.set(-0.62, 0.22, -0.18);
  root.add(sunbeam);
  const leftWallGroup = new THREE.Group();
  leftWallGroup.position.set(-2.9, 0, 0);
  root.add(leftWallGroup);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, 6.02), [
    wallMat,
    outerWallMat,
    outerWallMat,
    outerWallMat,
    outerWallMat,
    outerWallMat
  ]);
  leftWall.position.set(0, wallH / 2, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  leftWallGroup.add(leftWall);
  const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.76, 5.82), wainscotMat);
  leftWainscot.position.set(0.12, 0.38, 0);
  leftWainscot.receiveShadow = true;
  leftWallGroup.add(leftWainscot);
  const leftTopTrim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 6.04), oakTrimMat);
  leftTopTrim.position.set(0, wallH + 0.04, 0);
  leftWallGroup.add(leftTopTrim);
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 1.18), oakDarkMat);
  frameOuter.position.set(0.13, 1.85, 0.2);
  leftWallGroup.add(frameOuter);
  const canvasArt = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.74, 1),
    new THREE.MeshStandardMaterial({ color: "#f3d8a8", roughness: 0.85 })
  );
  canvasArt.position.set(0.15, 1.85, 0.2);
  leftWallGroup.add(canvasArt);
  const artHill = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.26, 0.92),
    new THREE.MeshStandardMaterial({ color: "#6b9468", roughness: 0.9 })
  );
  artHill.position.set(0.165, 1.63, 0.2);
  leftWallGroup.add(artHill);
  const artSun = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16),
    new THREE.MeshStandardMaterial({ color: "#e89643", roughness: 0.7 })
  );
  artSun.rotation.z = Math.PI / 2;
  artSun.position.set(0.165, 1.98, 0.42);
  leftWallGroup.add(artSun);
  const hemiLight = new THREE.HemisphereLight("#fff4de", "#8a6f5a", 1.35);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight("#fff0cf", 2.4);
  sunLight.position.set(6.5, 9.5, 5.5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 26;
  const d = 5.5;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -5e-4;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);
  const fillLight = new THREE.DirectionalLight("#b5d4ff", 0.6);
  fillLight.position.set(-6, 4.5, -4);
  scene.add(fillLight);
  const lampLightA = new THREE.PointLight("#ffba66", 0, 7.5, 1.6);
  lampLightA.position.set(-0.8, 1, -1.5);
  scene.add(lampLightA);
  const lampLightB = new THREE.PointLight("#ffba66", 0, 7.5, 1.6);
  lampLightB.position.set(0.8, 1, -1.5);
  scene.add(lampLightB);
  scene.fog = new THREE.FogExp2("#f5e5cc", 0.012);
  const dustCount = 44;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustPhases = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 5.2;
    dustPositions[i * 3 + 1] = 0.35 + Math.random() * 2.4;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 5.2;
    dustPhases[i] = Math.random() * Math.PI * 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: "#ffe9a8",
    size: 0.07,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);
  const spCount = 36;
  const spPos = new Float32Array(spCount * 3);
  const spVel = Array.from({ length: spCount }, () => new THREE.Vector3());
  let spLife = 0;
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute("position", new THREE.BufferAttribute(spPos, 3));
  const spMat = new THREE.PointsMaterial({
    color: "#ffd659",
    size: 0.16,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const sparklePoints = new THREE.Points(spGeo, spMat);
  root.add(sparklePoints);
  const cDayZenith = new THREE.Color("#6ba6e6");
  const cGoldZenith = new THREE.Color("#6b5b96");
  const cNightZenith = new THREE.Color("#131936");
  const cDayHorizon = new THREE.Color("#fce5c5");
  const cGoldHorizon = new THREE.Color("#f29c6b");
  const cNightHorizon = new THREE.Color("#27325c");
  const cDayGround = new THREE.Color("#cfa882");
  const cNightGround = new THREE.Color("#1a1829");
  const cSunDay = new THREE.Color("#fff1d0");
  const cSunGold = new THREE.Color("#ffb46b");
  const cMoonNight = new THREE.Color("#9cb8f0");
  const cHemiSkyDay = new THREE.Color("#fff5e0");
  const cHemiSkyNight = new THREE.Color("#687db8");
  const cHemiGndDay = new THREE.Color("#8f7058");
  const cHemiGndNight = new THREE.Color("#3b3248");
  const tmpColor = new THREE.Color();
  function lerp3Color(out, a, b, c, t) {
    if (t < 0.5) {
      out.lerpColors(a, b, t * 2);
    } else {
      out.lerpColors(b, c, (t - 0.5) * 2);
    }
  }
  function updateAtmosphere(timeOfDay, elapsed, lampPositions) {
    const t = THREE.MathUtils.clamp(timeOfDay, 0, 1);
    lerp3Color(skyMaterial.uniforms.uZenith.value, cDayZenith, cGoldZenith, cNightZenith, t);
    lerp3Color(skyMaterial.uniforms.uHorizon.value, cDayHorizon, cGoldHorizon, cNightHorizon, t);
    skyMaterial.uniforms.uGround.value.lerpColors(cDayGround, cNightGround, t);
    skyMaterial.uniforms.uNightFactor.value = t;
    skyMaterial.uniforms.uTime.value = elapsed;
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(skyMaterial.uniforms.uHorizon.value);
    }
    lerp3Color(sunLight.color, cSunDay, cSunGold, cMoonNight, t);
    sunLight.intensity = THREE.MathUtils.lerp(2.45, 1.05, t);
    const angle = THREE.MathUtils.lerp(0.7, -0.45, t);
    sunLight.position.set(Math.cos(angle) * 8.5, THREE.MathUtils.lerp(9.5, 7.2, t), 5.5);
    hemiLight.color.lerpColors(cHemiSkyDay, cHemiSkyNight, t);
    hemiLight.groundColor.lerpColors(cHemiGndDay, cHemiGndNight, t);
    hemiLight.intensity = THREE.MathUtils.lerp(1.35, 0.98, t);
    fillLight.intensity = THREE.MathUtils.lerp(0.55, 0.45, t);
    const lampGlow = THREE.MathUtils.smoothstep(t, 0.25, 0.92);
    const flicker = 1 + Math.sin(elapsed * 4.5) * 0.03;
    const lampIntensity = lampGlow * 3.6 * flicker;
    if (lampPositions.length >= 2) {
      lampLightA.position.copy(lampPositions[0]);
      lampLightB.position.copy(lampPositions[1]);
      lampLightA.intensity = lampIntensity;
      lampLightB.intensity = lampIntensity;
    } else if (lampPositions.length === 1) {
      lampLightA.position.copy(lampPositions[0]);
      lampLightA.intensity = lampIntensity;
      lampLightB.intensity = 0;
    } else {
      lampLightA.position.set(-1.6, 1.5, -1.6);
      lampLightB.position.set(1.6, 1.3, 0.8);
      lampLightA.intensity = lampGlow * 2.4;
      lampLightB.intensity = lampGlow * 1.4;
    }
    tmpColor.lerpColors(cSunDay, cMoonNight, t);
    windowGlowMat.emissive.copy(tmpColor);
    windowGlowMat.emissiveIntensity = THREE.MathUtils.lerp(0.95, 0.45, t);
    sunbeamMat.color.copy(tmpColor);
    sunbeamMat.opacity = THREE.MathUtils.lerp(0.13, 0.06, t);
  }
  function triggerCelebration(origin) {
    spLife = 1.6;
    const attr = spGeo.getAttribute("position");
    for (let i = 0; i < spCount; i++) {
      attr.setXYZ(i, origin.x, origin.y + 0.4, origin.z);
      const a = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 1.6;
      spVel[i].set(Math.cos(a) * spd, 1.6 + Math.random() * 1.9, Math.sin(a) * spd);
    }
    attr.needsUpdate = true;
    spMat.opacity = 1;
  }
  function updateParticles(dt, elapsed) {
    const dAttr = dustGeo.getAttribute("position");
    for (let i = 0; i < dustCount; i++) {
      const y = dAttr.getY(i) + Math.sin(elapsed * 0.8 + dustPhases[i]) * 18e-4;
      const x = dAttr.getX(i) + Math.cos(elapsed * 0.5 + dustPhases[i]) * 12e-4;
      dAttr.setXY(i, x, y);
    }
    dAttr.needsUpdate = true;
    if (spLife > 0) {
      spLife = Math.max(0, spLife - dt);
      const sAttr = spGeo.getAttribute("position");
      for (let i = 0; i < spCount; i++) {
        spVel[i].y -= 2.4 * dt;
        sAttr.setXYZ(
          i,
          sAttr.getX(i) + spVel[i].x * dt,
          Math.max(0.05, sAttr.getY(i) + spVel[i].y * dt),
          sAttr.getZ(i) + spVel[i].z * dt
        );
      }
      sAttr.needsUpdate = true;
      spMat.opacity = Math.min(1, spLife / 0.8);
    }
  }
  return {
    root,
    skyMaterial,
    sunLight,
    hemiLight,
    fillLight,
    lampLightA,
    lampLightB,
    windowGlowMat,
    sunbeamMat,
    dustPoints,
    sparklePoints,
    riverRug,
    textures: [woodTex, wallTex],
    updateAtmosphere,
    triggerCelebration,
    updateParticles
  };
}

// src/levels.ts
var PROP_LABELS = {
  cat: "Curious Cat",
  key: "Golden Key",
  yarn: "Yarn Ball",
  teacup: "Teacup",
  musicbox: "Music Box"
};
var PREP_LABELS = {
  on: "on",
  under: "under",
  inside: "inside",
  between: "between",
  beside: "beside",
  behind: "behind",
  in_front_of: "in front of",
  across: "across"
};
var LANDMARK_LABELS = {
  oak_table: "the oak table",
  twin_lamps: "the twin lamps",
  bookshelf: "the bookshelf",
  cushion: "the cushion",
  wooden_bridge: "the wooden bridge",
  treasure_chest: "the treasure chest"
};
function getLocalAnchor(landmark, prep) {
  switch (landmark) {
    case "oak_table":
      switch (prep) {
        case "on":
          return { pos: { x: 0, y: 1.02, z: 0 } };
        case "under":
          return { pos: { x: 0, y: 0, z: 0.02 } };
        case "beside":
          return { pos: { x: 1.38, y: 0, z: 0.05 } };
        case "behind":
          return { pos: { x: 0, y: 0, z: -0.96 } };
        case "in_front_of":
          return { pos: { x: 0, y: 0, z: 0.98 } };
        case "between":
          return { pos: { x: 0, y: 0, z: 0 } };
        case "across":
          return { pos: { x: 0, y: 1.02, z: 0.25 } };
        case "inside":
          return { pos: { x: 0, y: 0, z: 0 } };
      }
      break;
    case "twin_lamps":
      switch (prep) {
        case "between":
          return { pos: { x: 0, y: 0.34, z: 0.02 } };
        case "on":
          return { pos: { x: -0.68, y: 1.24, z: 0 } };
        case "under":
          return { pos: { x: 0, y: 0, z: 0.45 } };
        case "beside":
          return { pos: { x: 1.26, y: 0, z: 0.08 } };
        case "behind":
          return { pos: { x: 0, y: 0, z: -0.64 } };
        case "in_front_of":
          return { pos: { x: 0, y: 0, z: 0.72 } };
        case "across":
          return { pos: { x: 0, y: 0.34, z: 0.02 } };
        case "inside":
          return { pos: { x: 0, y: 0.34, z: 0.02 } };
      }
      break;
    case "bookshelf":
      switch (prep) {
        case "behind":
          return { pos: { x: 0, y: 0, z: -0.66 } };
        case "in_front_of":
          return { pos: { x: 0, y: 0, z: 0.68 } };
        case "beside":
          return { pos: { x: 1.15, y: 0, z: 0.05 } };
        case "on":
          return { pos: { x: -0.18, y: 1.71, z: 0.02 } };
        case "under":
          return { pos: { x: 0, y: 0, z: 0.42 } };
        case "between":
          return { pos: { x: 0, y: 0.64, z: 0.04 } };
        case "inside":
          return { pos: { x: 0.02, y: 0.12, z: 0.06 } };
        case "across":
          return { pos: { x: 0, y: 0, z: 0.68 } };
      }
      break;
    case "cushion":
      switch (prep) {
        case "on":
          return { pos: { x: 0, y: 0.24, z: 0 } };
        case "beside":
          return { pos: { x: 0.86, y: 0, z: 0.08 } };
        case "behind":
          return { pos: { x: 0, y: 0, z: -0.84 } };
        case "in_front_of":
          return { pos: { x: 0, y: 0, z: 0.84 } };
        case "under":
          return { pos: { x: 0.35, y: 0, z: 0.35 } };
        case "between":
          return { pos: { x: 0, y: 0.24, z: 0 } };
        case "inside":
          return { pos: { x: 0, y: 0.24, z: 0 } };
        case "across":
          return { pos: { x: 0.92, y: 0, z: 0 } };
      }
      break;
    case "wooden_bridge":
      switch (prep) {
        case "across":
          return { pos: { x: 1.38, y: 0, z: 0 }, arcOverBridge: true };
        case "on":
          return { pos: { x: 0, y: 0.44, z: 0 } };
        case "under":
          return { pos: { x: 0, y: 0, z: 0 } };
        case "beside":
          return { pos: { x: -1.35, y: 0, z: 0 } };
        case "behind":
          return { pos: { x: 0, y: 0, z: -0.92 } };
        case "in_front_of":
          return { pos: { x: 0, y: 0, z: 0.92 } };
        case "between":
          return { pos: { x: 0, y: 0.44, z: 0 } };
        case "inside":
          return { pos: { x: 0, y: 0, z: 0 } };
      }
      break;
    case "treasure_chest":
      switch (prep) {
        case "inside":
          return { pos: { x: 0, y: 0.08, z: 0.02 } };
        case "in_front_of":
          return { pos: { x: 0, y: 0, z: 0.72 } };
        case "behind":
          return { pos: { x: 0, y: 0, z: -0.78 } };
        case "beside":
          return { pos: { x: 0.88, y: 0, z: 0.05 } };
        case "on":
          return { pos: { x: 0, y: 0.5, z: 0.28 } };
        case "under":
          return { pos: { x: 0, y: 0, z: 0.56 } };
        case "between":
          return { pos: { x: 0, y: 0.08, z: 0.02 } };
        case "across":
          return { pos: { x: 0.9, y: 0, z: 0 } };
      }
      break;
  }
  return { pos: { x: 0, y: 0, z: 0 } };
}
var LEVELS = [
  {
    id: 1,
    title: "Afternoon Nap",
    timeOfDay: 0,
    promptHtml: 'Place the <span class="hl-prop">Curious Cat</span> <span class="hl-prep">under</span> <span class="hl-land">the oak table</span>.',
    props: ["cat"],
    landmarks: [
      { id: "oak_table", position: { x: 0.1, y: 0, z: -0.35 } },
      { id: "cushion", position: { x: -1.55, y: 0, z: 1.15 } }
    ],
    prepositions: ["on", "under", "beside", "behind"],
    initialPositions: {
      cat: { x: 1.55, y: 0, z: 1.25 }
    },
    goals: [{ propId: "cat", prep: "under", landmark: "oak_table" }],
    successNote: "Cozy shade under the oak table \u2014 nap time approved!"
  },
  {
    id: 2,
    title: "Hidden Treasure",
    timeOfDay: 0.22,
    promptHtml: 'Hide the <span class="hl-prop">Golden Key</span> <span class="hl-prep">between</span> <span class="hl-land">the twin lamps</span>.',
    props: ["key", "cat"],
    landmarks: [
      { id: "twin_lamps", position: { x: -0.1, y: 0, z: -1.55 } },
      { id: "oak_table", position: { x: 0.45, y: 0, z: 0.75 } }
    ],
    prepositions: ["between", "on", "under", "beside"],
    initialPositions: {
      key: { x: -1.65, y: 0, z: 1.35 },
      cat: { x: -1.3, y: 0, z: 0.15 }
    },
    goals: [{ propId: "key", prep: "between", landmark: "twin_lamps" }],
    successNote: "Tucked safely right between the warm twin lamps!"
  },
  {
    id: 3,
    title: "Across the Creek",
    timeOfDay: 0.48,
    promptHtml: 'Move the <span class="hl-prop">Yarn Ball</span> <span class="hl-prep">across</span> <span class="hl-land">the wooden bridge</span>.',
    props: ["yarn", "cat"],
    landmarks: [
      { id: "wooden_bridge", position: { x: 0, y: 0, z: 0.1 } },
      { id: "cushion", position: { x: -1.55, y: 0, z: -1.45 } }
    ],
    prepositions: ["across", "on", "under", "beside"],
    initialPositions: {
      yarn: { x: -1.45, y: 0, z: 0.15 },
      cat: { x: -1.55, y: 0.24, z: -1.45 }
    },
    goals: [{ propId: "yarn", prep: "across", landmark: "wooden_bridge" }],
    successNote: "Rolled cleanly across the wooden bridge to the far bank!"
  },
  {
    id: 4,
    title: "Golden Hour Tea",
    timeOfDay: 0.68,
    promptHtml: 'Set the <span class="hl-prop">Teacup</span> <span class="hl-prep">beside</span> <span class="hl-land">the cushion</span>, and place the <span class="hl-prop">Curious Cat</span> <span class="hl-prep">on</span> <span class="hl-land">the oak table</span>.',
    props: ["teacup", "cat"],
    landmarks: [
      { id: "cushion", position: { x: -1.25, y: 0, z: 1.05 } },
      { id: "oak_table", position: { x: 0.55, y: 0, z: -0.95 } }
    ],
    prepositions: ["beside", "on", "under", "in_front_of"],
    initialPositions: {
      teacup: { x: 1.65, y: 0, z: 1.45 },
      cat: { x: -1.65, y: 0, z: -1.1 }
    },
    goals: [
      { propId: "teacup", prep: "beside", landmark: "cushion" },
      { propId: "cat", prep: "on", landmark: "oak_table" }
    ],
    successNote: "Warm tea beside the cushion and a proud perch on the table!"
  },
  {
    id: 5,
    title: "Secret Stash",
    timeOfDay: 0.86,
    promptHtml: 'Tuck the <span class="hl-prop">Golden Key</span> <span class="hl-prep">inside</span> <span class="hl-land">the treasure chest</span>, and hide the <span class="hl-prop">Curious Cat</span> <span class="hl-prep">behind</span> <span class="hl-land">the bookshelf</span>.',
    props: ["key", "cat"],
    landmarks: [
      { id: "treasure_chest", position: { x: -1.15, y: 0, z: 0.85 }, rotationY: 0.35 },
      { id: "bookshelf", position: { x: 0.75, y: 0, z: -1.25 } }
    ],
    prepositions: ["inside", "behind", "in_front_of", "on", "beside"],
    initialPositions: {
      key: { x: 1.45, y: 0, z: 1.35 },
      cat: { x: -0.1, y: 0, z: 1.45 }
    },
    goals: [
      { propId: "key", prep: "inside", landmark: "treasure_chest" },
      { propId: "cat", prep: "behind", landmark: "bookshelf" }
    ],
    successNote: "Rotate around to peek \u2014 key locked inside and cat stealthily behind!"
  },
  {
    id: 6,
    title: "Starry Lullaby",
    timeOfDay: 1,
    promptHtml: 'Place the <span class="hl-prop">Music Box</span> <span class="hl-prep">between</span> <span class="hl-land">the twin lamps</span>, the <span class="hl-prop">Yarn Ball</span> <span class="hl-prep">in front of</span> <span class="hl-land">the treasure chest</span>, and the <span class="hl-prop">Curious Cat</span> <span class="hl-prep">on</span> <span class="hl-land">the cushion</span>.',
    props: ["musicbox", "yarn", "cat"],
    landmarks: [
      { id: "twin_lamps", position: { x: -0.25, y: 0, z: -1.6 } },
      { id: "treasure_chest", position: { x: 1.35, y: 0, z: 0.25 }, rotationY: -0.35 },
      { id: "cushion", position: { x: -1.25, y: 0, z: 1.05 } }
    ],
    prepositions: ["between", "in_front_of", "on", "inside", "behind"],
    initialPositions: {
      musicbox: { x: 0.2, y: 0, z: 1.25 },
      yarn: { x: -1.65, y: 0, z: -0.2 },
      cat: { x: 0.05, y: 0, z: 0.55 }
    },
    goals: [
      { propId: "musicbox", prep: "between", landmark: "twin_lamps" },
      { propId: "yarn", prep: "in_front_of", landmark: "treasure_chest" },
      { propId: "cat", prep: "on", landmark: "cushion" }
    ],
    successNote: "The starry evening diorama is complete \u2014 sweet dreams, little cat!"
  }
];

// src/shaderWarmup.ts
import * as THREE2 from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE2.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE2.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE2.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE2.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    await renderer.compileAsync(scene, camera);
    renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/ui.ts
var DioramaUI = class {
  titleOverlay = document.getElementById("title-overlay");
  btnStart = document.getElementById("btn-start");
  titleHint = document.getElementById("title-controls-hint");
  hudTop = document.getElementById("hud-top");
  hudBottom = document.getElementById("hud-bottom");
  levelPill = document.getElementById("hud-level-pill");
  levelTitle = document.getElementById("hud-level-title");
  scorePill = document.getElementById("hud-score-pill");
  goalPrompt = document.getElementById("hud-goal-prompt");
  btnTime = document.getElementById("btn-time");
  btnResetCam = document.getElementById("btn-reset-cam");
  btnMute = document.getElementById("btn-mute");
  btnTest = document.getElementById("btn-test");
  cameraTip = document.getElementById("camera-tip");
  sentencePreview = document.getElementById("sentence-preview");
  propChips = document.getElementById("prop-chips");
  propDivider = document.getElementById("prop-divider");
  prepChips = document.getElementById("prep-chips");
  landChips = document.getElementById("land-chips");
  toast = document.getElementById("feedback-toast");
  toastTimer = null;
  modalOverlay = document.getElementById("modal-overlay");
  modalTitle = document.getElementById("modal-title");
  modalText = document.getElementById("modal-text");
  btnModalNext = document.getElementById("btn-modal-next");
  callbacks;
  constructor(callbacks) {
    this.callbacks = callbacks;
    if (window.matchMedia("(pointer: coarse)").matches) {
      this.titleHint.textContent = "Drag to rotate the room \u2022 Pinch to zoom \u2022 Tap phrases to place";
      this.cameraTip.textContent = "Drag room to rotate \u2022 Pinch to zoom \u2022 Tap chips to snap props";
    }
    this.btnStart.addEventListener("click", () => {
      if (this.btnStart.dataset.gate === "loading") return;
      this.callbacks.onStart();
    });
    this.btnTest.addEventListener("click", () => this.callbacks.onComfortTest());
    this.btnTime.addEventListener("click", () => this.callbacks.onToggleTime());
    this.btnResetCam.addEventListener("click", () => this.callbacks.onResetCamera());
    this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
    this.btnModalNext.addEventListener("click", () => this.callbacks.onModalNext());
  }
  setReady() {
    this.btnStart.dataset.gate = "ready";
    this.btnStart.textContent = "Start Arranging";
  }
  showTitle() {
    this.titleOverlay.classList.remove("hidden");
    this.hudTop.classList.add("hidden");
    this.hudBottom.classList.add("hidden");
    this.modalOverlay.classList.add("hidden");
  }
  showGameplay() {
    this.titleOverlay.classList.add("hidden");
    this.hudTop.classList.remove("hidden");
    this.hudBottom.classList.remove("hidden");
    this.modalOverlay.classList.add("hidden");
  }
  renderLevel(level, levelIndex, totalLevels, score, selectedProp, selectedPrep, selectedLandmark) {
    this.levelPill.textContent = `Room ${levelIndex + 1} / ${totalLevels}`;
    this.levelTitle.textContent = level.title;
    this.scorePill.textContent = `\u2605 ${score}`;
    this.goalPrompt.innerHTML = level.promptHtml;
    this.propChips.innerHTML = "";
    if (level.props.length > 1) {
      this.propChips.style.display = "flex";
      this.propDivider.style.display = "";
      const lbl = document.createElement("span");
      lbl.className = "chip-label";
      lbl.textContent = "Prop:";
      this.propChips.appendChild(lbl);
      for (const p of level.props) {
        const btn = document.createElement("button");
        btn.className = `chip-btn prop-chip${p === selectedProp ? " active" : ""}`;
        btn.textContent = PROP_LABELS[p];
        btn.addEventListener("click", () => this.callbacks.onSelectProp(p));
        this.propChips.appendChild(btn);
      }
    } else {
      this.propChips.style.display = "none";
      this.propDivider.style.display = "none";
    }
    this.prepChips.innerHTML = "";
    const prepLbl = document.createElement("span");
    prepLbl.className = "chip-label";
    prepLbl.textContent = "Where:";
    this.prepChips.appendChild(prepLbl);
    for (const prep of level.prepositions) {
      const btn = document.createElement("button");
      btn.className = `chip-btn prep-chip${prep === selectedPrep ? " active" : ""}`;
      btn.textContent = PREP_LABELS[prep];
      btn.addEventListener("click", () => this.callbacks.onSelectPrep(prep));
      this.prepChips.appendChild(btn);
    }
    this.landChips.innerHTML = "";
    const landLbl = document.createElement("span");
    landLbl.className = "chip-label";
    landLbl.textContent = "Landmark:";
    this.landChips.appendChild(landLbl);
    for (const lm of level.landmarks) {
      const btn = document.createElement("button");
      btn.className = `chip-btn land-chip${lm.id === selectedLandmark ? " active" : ""}`;
      btn.textContent = LANDMARK_LABELS[lm.id].replace(/^the /, "");
      btn.addEventListener("click", () => this.callbacks.onSelectLandmark(lm.id));
      this.landChips.appendChild(btn);
    }
    this.updateSentencePreview(selectedProp, selectedPrep, selectedLandmark);
  }
  updateSentencePreview(prop, prep, landmark) {
    const prepText = prep ? PREP_LABELS[prep] : "\u2026";
    const landText = landmark ? LANDMARK_LABELS[landmark] : "\u2026";
    this.sentencePreview.innerHTML = `Place <span class="slot-badge prop">${PROP_LABELS[prop]}</span> <span class="slot-badge prep">${prepText}</span> <span class="slot-badge land">${landText}</span>`;
  }
  updateTimeButton(timeOfDay) {
    if (timeOfDay >= 0.6) {
      this.btnTime.textContent = "\u{1F319} Night";
      this.btnTime.classList.add("night-active");
    } else if (timeOfDay >= 0.35) {
      this.btnTime.textContent = "\u{1F305} Dusk";
      this.btnTime.classList.remove("night-active");
    } else {
      this.btnTime.textContent = "\u2600 Day";
      this.btnTime.classList.remove("night-active");
    }
  }
  updateMuteButton(muted) {
    this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
  }
  showToast(message, kind, durationMs = 3400) {
    this.toast.textContent = message;
    this.toast.className = `${kind} show`;
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toast.classList.remove("show");
    }, durationMs);
  }
  hideToast() {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
    this.toast.classList.remove("show");
  }
  showModal(title, body, buttonLabel) {
    this.modalTitle.textContent = title;
    this.modalText.textContent = body;
    this.btnModalNext.textContent = buttonLabel;
    this.modalOverlay.classList.remove("hidden");
  }
  hideModal() {
    this.modalOverlay.classList.add("hidden");
  }
};

// src/main.ts
var PawsAndPrepositionsGame = class {
  canvas;
  renderer;
  scene;
  camera;
  controls;
  timer = new THREE3.Timer();
  diorama;
  audio = new CozyAudio();
  ui;
  // Loaded GLB templates
  templates = /* @__PURE__ */ new Map();
  levelGroup = new THREE3.Group();
  propEntities = /* @__PURE__ */ new Map();
  landmarkNodes = /* @__PURE__ */ new Map();
  lampWorldPositions = [];
  lampShadeMaterials = [];
  selectionRing;
  // Game state
  screen = "title";
  paused = false;
  levelIndex = 0;
  score = 0;
  elapsed = 0;
  timeOfDay = 0;
  targetTimeOfDay = 0;
  // Phrase builder selection for current prop
  selectedProp = "cat";
  draftPrep = null;
  draftLandmark = null;
  // Cat reaction animation timers
  catCelebrateTimer = 0;
  catCuriousTimer = 0;
  levelCleared = false;
  modalTimeout = null;
  defaultCamPos = new THREE3.Vector3(5.9, 5.2, 6.3);
  defaultTarget = new THREE3.Vector3(0, 0.25, 0.15);
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.renderer = new THREE3.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE3.SRGBColorSpace;
    this.renderer.toneMapping = THREE3.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE3.PCFShadowMap;
    this.scene = new THREE3.Scene();
    this.camera = new THREE3.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.copy(this.defaultCamPos);
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.copy(this.defaultTarget);
    this.controls.minDistance = 4.6;
    this.controls.maxDistance = 12;
    this.controls.minPolarAngle = 0.28;
    this.controls.maxPolarAngle = Math.PI * 0.455;
    this.controls.enablePan = false;
    this.diorama = buildDioramaEnvironment(this.scene);
    this.scene.add(this.levelGroup);
    const ringGeo = new THREE3.RingGeometry(0.32, 0.4, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE3.MeshBasicMaterial({
      color: "#ffbe4f",
      transparent: true,
      opacity: 0.78,
      side: THREE3.DoubleSide,
      depthWrite: false
    });
    this.selectionRing = new THREE3.Mesh(ringGeo, ringMat);
    this.selectionRing.position.y = 0.025;
    this.selectionRing.visible = false;
    this.scene.add(this.selectionRing);
    this.ui = new DioramaUI({
      onStart: () => this.startGame(),
      onSelectProp: (propId) => this.selectProp(propId),
      onSelectPrep: (prep) => this.onPickPreposition(prep),
      onSelectLandmark: (lm) => this.onPickLandmark(lm),
      onComfortTest: () => this.runComfortTest(),
      onToggleTime: () => this.toggleDayNight(),
      onResetCamera: () => this.resetCamera(),
      onToggleMute: () => this.toggleMute(),
      onModalNext: () => this.handleModalNext()
    });
    this.onResize();
    window.addEventListener("resize", () => this.onResize());
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.paused = true;
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.paused = false;
    });
    this.registerWindowHandle();
    void this.boot();
  }
  async boot() {
    const loader = new GLTFLoader();
    const [catGltf, propsGltf, furnGltf] = await Promise.all([
      loader.loadAsync("assets/models/cat.glb"),
      loader.loadAsync("assets/models/props.glb"),
      loader.loadAsync("assets/models/furniture.glb"),
      this.audio.init()
    ]);
    const registerChildren = (root) => {
      for (const child of root.children) {
        child.traverse((node) => {
          if (node instanceof THREE3.Mesh) {
            node.castShadow = true;
            node.receiveShadow = true;
          }
        });
        this.templates.set(child.name, child);
      }
    };
    registerChildren(catGltf.scene);
    registerChildren(propsGltf.scene);
    registerChildren(furnGltf.scene);
    this.loadLevel(0, true);
    this.ui.updateMuteButton(this.audio.isMuted());
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      textures: this.diorama.textures
    });
    this.ui.setReady();
    this.timer.reset();
    requestAnimationFrame((t) => this.loop(t));
  }
  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.fov = w < h ? 48 : w < 900 ? 42 : 38;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
  cloneTemplate(name) {
    const src = this.templates.get(name);
    if (!src) {
      return new THREE3.Mesh(
        new THREE3.BoxGeometry(0.4, 0.4, 0.4),
        new THREE3.MeshStandardMaterial({ color: "#d8a06a" })
      );
    }
    const clone = src.clone(true);
    clone.traverse((node) => {
      if (node instanceof THREE3.Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
        if (node.name === "LampShade" || node.name === "LampGlow") {
          node.material = node.material.clone();
        }
      }
    });
    return clone;
  }
  createLandmarkNode(id) {
    const group = new THREE3.Group();
    group.name = `Landmark_${id}`;
    if (id === "oak_table") {
      const m = this.cloneTemplate("OakTable");
      group.add(m);
    } else if (id === "bookshelf") {
      const m = this.cloneTemplate("Bookshelf");
      m.rotation.y = Math.PI;
      group.add(m);
    } else if (id === "cushion") {
      const m = this.cloneTemplate("Cushion");
      group.add(m);
    } else if (id === "wooden_bridge") {
      const m = this.cloneTemplate("WoodenBridge");
      group.add(m);
    } else if (id === "treasure_chest") {
      const m = this.cloneTemplate("TreasureChest");
      m.rotation.y = Math.PI;
      group.add(m);
    } else if (id === "twin_lamps") {
      const consoleTop = new THREE3.Mesh(
        new THREE3.BoxGeometry(2.05, 0.08, 0.68),
        new THREE3.MeshStandardMaterial({ color: "#8a5b36", roughness: 0.56 })
      );
      consoleTop.position.set(0, 0.3, 0);
      consoleTop.castShadow = true;
      consoleTop.receiveShadow = true;
      group.add(consoleTop);
      const legMat = new THREE3.MeshStandardMaterial({ color: "#633e22", roughness: 0.62 });
      for (const [lx, lz] of [[-0.88, -0.24], [0.88, -0.24], [-0.88, 0.24], [0.88, 0.24]]) {
        const leg = new THREE3.Mesh(new THREE3.BoxGeometry(0.1, 0.28, 0.1), legMat);
        leg.position.set(lx, 0.14, lz);
        leg.castShadow = true;
        leg.receiveShadow = true;
        group.add(leg);
      }
      for (const sideX of [-0.68, 0.68]) {
        const lamp = this.cloneTemplate("TableLamp");
        lamp.position.set(sideX, 0.34, 0);
        lamp.traverse((node) => {
          if (node instanceof THREE3.Mesh && (node.name === "LampShade" || node.name === "LampGlow")) {
            if (node.material instanceof THREE3.MeshStandardMaterial) {
              this.lampShadeMaterials.push(node.material);
            }
          }
        });
        group.add(lamp);
      }
    }
    return group;
  }
  createPropEntity(id) {
    const group = new THREE3.Group();
    group.name = `Prop_${id}`;
    let templateName = "CuriousCat";
    let scale = 1;
    let shadowRadius = 0.34;
    let faceForward = false;
    if (id === "cat") {
      templateName = "CuriousCat";
      scale = 0.96;
      shadowRadius = 0.36;
      faceForward = true;
    } else if (id === "key") {
      templateName = "GoldenKey";
      scale = 1.15;
      shadowRadius = 0.26;
    } else if (id === "yarn") {
      templateName = "YarnBall";
      scale = 1.08;
      shadowRadius = 0.26;
    } else if (id === "teacup") {
      templateName = "Teacup";
      scale = 1.12;
      shadowRadius = 0.26;
    } else if (id === "musicbox") {
      templateName = "MusicBox";
      scale = 1.08;
      shadowRadius = 0.28;
      faceForward = true;
    }
    const model = this.cloneTemplate(templateName);
    model.scale.setScalar(scale);
    if (faceForward) {
      model.rotation.y = Math.PI;
    }
    group.add(model);
    const shadow = createContactShadowDecal(shadowRadius);
    group.add(shadow);
    const headPivot = id === "cat" ? model.getObjectByName("HeadPivot") ?? void 0 : void 0;
    const tailPivot = id === "cat" ? model.getObjectByName("TailPivot") ?? void 0 : void 0;
    return {
      id,
      group,
      model,
      shadow,
      prep: null,
      landmark: null,
      animating: false,
      animTime: 0,
      animDuration: 0.46,
      startPos: new THREE3.Vector3(),
      endPos: new THREE3.Vector3(),
      arcHeight: 0.6,
      baseScale: scale,
      headPivot,
      tailPivot
    };
  }
  loadLevel(index, instantTime = false) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = LEVELS[this.levelIndex];
    this.levelCleared = false;
    this.catCelebrateTimer = 0;
    this.catCuriousTimer = 0;
    if (this.modalTimeout !== null) {
      window.clearTimeout(this.modalTimeout);
      this.modalTimeout = null;
    }
    while (this.levelGroup.children.length > 0) {
      this.levelGroup.remove(this.levelGroup.children[0]);
    }
    this.propEntities.clear();
    this.landmarkNodes.clear();
    this.lampWorldPositions = [];
    this.lampShadeMaterials = [];
    const hasBridge = level.landmarks.some((l) => l.id === "wooden_bridge");
    this.diorama.riverRug.visible = hasBridge;
    for (const lm of level.landmarks) {
      const node = this.createLandmarkNode(lm.id);
      node.position.set(lm.position.x, lm.position.y, lm.position.z);
      if (lm.rotationY) node.rotation.y = lm.rotationY;
      this.levelGroup.add(node);
      this.landmarkNodes.set(lm.id, node);
      if (lm.id === "twin_lamps") {
        this.lampWorldPositions.push(
          new THREE3.Vector3(lm.position.x - 0.68, lm.position.y + 1, lm.position.z),
          new THREE3.Vector3(lm.position.x + 0.68, lm.position.y + 1, lm.position.z)
        );
      }
    }
    for (const propId of level.props) {
      const entity = this.createPropEntity(propId);
      const initPos = level.initialPositions[propId] ?? { x: 1.2, y: 0, z: 1.2 };
      entity.group.position.set(initPos.x, initPos.y, initPos.z);
      this.levelGroup.add(entity.group);
      this.propEntities.set(propId, entity);
    }
    this.targetTimeOfDay = level.timeOfDay;
    if (instantTime) {
      this.timeOfDay = level.timeOfDay;
    }
    this.ui.updateTimeButton(this.targetTimeOfDay);
    this.selectedProp = level.props[0];
    this.draftPrep = null;
    this.draftLandmark = null;
    this.syncUI();
    this.syncStateSnapshot();
  }
  syncUI() {
    const level = LEVELS[this.levelIndex];
    this.ui.renderLevel(
      level,
      this.levelIndex,
      LEVELS.length,
      this.score,
      this.selectedProp,
      this.draftPrep,
      this.draftLandmark
    );
  }
  startGame() {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.screen = "playing";
    this.score = 0;
    this.ui.showGameplay();
    this.loadLevel(0, false);
    this.resetCamera();
    this.syncStateSnapshot();
  }
  selectProp(propId) {
    const entity = this.propEntities.get(propId);
    if (!entity) return;
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.selectedProp = propId;
    this.draftPrep = entity.prep;
    this.draftLandmark = entity.landmark;
    this.syncUI();
    this.syncStateSnapshot();
  }
  onPickPreposition(prep) {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.draftPrep = prep;
    if (this.draftLandmark) {
      this.placeProp(this.selectedProp, this.draftPrep, this.draftLandmark);
    } else {
      const level = LEVELS[this.levelIndex];
      if (level.landmarks.length === 1) {
        this.draftLandmark = level.landmarks[0].id;
        this.placeProp(this.selectedProp, this.draftPrep, this.draftLandmark);
      } else {
        this.syncUI();
      }
    }
  }
  onPickLandmark(landmark) {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.draftLandmark = landmark;
    if (this.draftPrep) {
      this.placeProp(this.selectedProp, this.draftPrep, this.draftLandmark);
    } else {
      this.syncUI();
    }
  }
  placeProp(propId, prep, landmark) {
    const entity = this.propEntities.get(propId);
    const lmNode = this.landmarkNodes.get(landmark);
    if (!entity || !lmNode) return;
    this.selectedProp = propId;
    this.draftPrep = prep;
    this.draftLandmark = landmark;
    const anchor = getLocalAnchor(landmark, prep);
    const localVec = new THREE3.Vector3(anchor.pos.x, anchor.pos.y, anchor.pos.z);
    lmNode.updateMatrixWorld(true);
    const worldTarget = localVec.applyMatrix4(lmNode.matrixWorld);
    for (const [otherId, other] of this.propEntities.entries()) {
      if (otherId !== propId && other.prep === prep && other.landmark === landmark) {
        worldTarget.x += 0.34;
      }
    }
    entity.prep = prep;
    entity.landmark = landmark;
    entity.startPos.copy(entity.group.position);
    entity.endPos.copy(worldTarget);
    entity.animTime = 0;
    entity.animDuration = anchor.arcOverBridge ? 0.65 : 0.44;
    entity.arcHeight = anchor.arcOverBridge ? 0.95 : 0.55;
    entity.animating = true;
    this.audio.playSnap();
    if (propId === "cat") {
      this.audio.playMeow();
    }
    this.syncUI();
    this.syncStateSnapshot();
  }
  runComfortTest() {
    if (this.screen !== "playing" || this.levelCleared) return false;
    this.audio.unlockAndStartBgm();
    const level = LEVELS[this.levelIndex];
    const missing = [];
    for (const goal of level.goals) {
      const entity = this.propEntities.get(goal.propId);
      if (!entity || entity.prep !== goal.prep || entity.landmark !== goal.landmark) {
        if (!entity || !entity.prep || !entity.landmark) {
          missing.push(
            `Place the ${PROP_LABELS[goal.propId]} ${PREP_LABELS[goal.prep]} ${LANDMARK_LABELS[goal.landmark]}.`
          );
        } else {
          missing.push(
            `The ${PROP_LABELS[goal.propId]} is ${PREP_LABELS[entity.prep]} ${LANDMARK_LABELS[entity.landmark]} \u2014 try ${PREP_LABELS[goal.prep]} ${LANDMARK_LABELS[goal.landmark]}!`
          );
        }
      }
    }
    if (missing.length === 0) {
      this.levelCleared = true;
      this.score += 100;
      this.catCelebrateTimer = 2.4;
      this.audio.playPurr();
      this.audio.playSuccess();
      const cat = this.propEntities.get("cat");
      const origin = cat ? cat.group.position : new THREE3.Vector3(0, 0.5, 0);
      this.diorama.triggerCelebration(origin);
      this.ui.showToast("Purr-fect placement! The curious cat approves!", "success", 2600);
      this.syncUI();
      this.syncStateSnapshot();
      const isFinal = this.levelIndex >= LEVELS.length - 1;
      this.modalTimeout = window.setTimeout(() => {
        if (isFinal) {
          this.screen = "gameover";
          this.ui.showModal(
            "Master Set-Designer!",
            `You arranged all ${LEVELS.length} cozy rooms from sunny afternoon to starry evening! Final Score: \u2605 ${this.score}`,
            "Play Again"
          );
        } else {
          this.ui.showModal("Purr-fect!", level.successNote, "Next Room \u2192");
        }
        this.syncStateSnapshot();
      }, 1150);
      return true;
    } else {
      this.catCuriousTimer = 1.4;
      this.audio.playHint();
      this.audio.playMeow();
      this.ui.showToast(`Hint: ${missing[0]}`, "hint", 4200);
      return false;
    }
  }
  handleModalNext() {
    this.audio.playClick();
    this.ui.hideModal();
    if (this.levelIndex >= LEVELS.length - 1) {
      this.startGame();
    } else {
      this.nextLevel();
    }
  }
  nextLevel() {
    if (this.levelIndex + 1 < LEVELS.length) {
      this.screen = "playing";
      this.ui.hideModal();
      this.loadLevel(this.levelIndex + 1, false);
    } else {
      this.screen = "gameover";
      this.syncStateSnapshot();
    }
  }
  setTimeOfDay(val) {
    this.targetTimeOfDay = THREE3.MathUtils.clamp(val, 0, 1);
    this.ui.updateTimeButton(this.targetTimeOfDay);
  }
  toggleDayNight() {
    this.audio.unlockAndStartBgm();
    this.audio.playTimeShift();
    if (this.targetTimeOfDay < 0.35) {
      this.targetTimeOfDay = 0.55;
    } else if (this.targetTimeOfDay < 0.75) {
      this.targetTimeOfDay = 1;
    } else {
      this.targetTimeOfDay = 0;
    }
    this.ui.updateTimeButton(this.targetTimeOfDay);
  }
  resetCamera() {
    this.audio.playClick();
    this.camera.position.copy(this.defaultCamPos);
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();
  }
  toggleMute() {
    this.audio.unlockAndStartBgm();
    const muted = this.audio.toggleMute();
    this.ui.updateMuteButton(muted);
  }
  stepSimulation(dt) {
    this.elapsed += dt;
    this.timeOfDay += (this.targetTimeOfDay - this.timeOfDay) * Math.min(1, dt * 2.4);
    this.diorama.updateAtmosphere(this.timeOfDay, this.elapsed, this.lampWorldPositions);
    const nightGlow = THREE3.MathUtils.smoothstep(this.timeOfDay, 0.2, 0.9);
    for (const mat of this.lampShadeMaterials) {
      mat.emissive.set("#ffbb5c");
      mat.emissiveIntensity = THREE3.MathUtils.lerp(0.15, 1.35, nightGlow);
    }
    if (this.screen === "title") {
      const a = this.elapsed * 0.22;
      this.camera.position.set(Math.cos(a) * 7.8, 4.9, Math.sin(a) * 7.8);
      this.camera.lookAt(this.defaultTarget);
    } else {
      this.controls.update();
    }
    for (const entity of this.propEntities.values()) {
      if (entity.animating) {
        entity.animTime += dt;
        const u = Math.min(1, entity.animTime / entity.animDuration);
        const ease = 1 - Math.pow(1 - u, 3);
        entity.group.position.lerpVectors(entity.startPos, entity.endPos, ease);
        entity.group.position.y += Math.sin(u * Math.PI) * entity.arcHeight;
        const stretch = 1 + Math.sin(u * Math.PI) * 0.14;
        const squash = 1 / Math.sqrt(stretch);
        entity.model.scale.set(
          entity.baseScale * squash,
          entity.baseScale * stretch,
          entity.baseScale * squash
        );
        entity.shadow.scale.setScalar(Math.max(0.45, 1 - Math.sin(u * Math.PI) * 0.45));
        if (u >= 1) {
          entity.animating = false;
          entity.group.position.copy(entity.endPos);
          entity.model.scale.setScalar(entity.baseScale);
          entity.shadow.scale.setScalar(1);
        }
      }
      if (entity.id === "cat") {
        if (entity.tailPivot) {
          const wagSpeed = this.catCelebrateTimer > 0 ? 11 : 2.8;
          entity.tailPivot.rotation.z = Math.sin(this.elapsed * wagSpeed) * 0.28;
        }
        if (entity.headPivot) {
          if (this.catCuriousTimer > 0) {
            entity.headPivot.rotation.z = Math.sin(this.elapsed * 7.5) * 0.34;
          } else if (this.catCelebrateTimer > 0) {
            entity.headPivot.rotation.x = Math.sin(this.elapsed * 10) * 0.18;
            entity.headPivot.rotation.z = 0;
          } else {
            entity.headPivot.rotation.z = Math.sin(this.elapsed * 1.1) * 0.12;
            entity.headPivot.rotation.x = Math.sin(this.elapsed * 0.7) * 0.06;
          }
        }
        if (this.catCelebrateTimer > 0 && !entity.animating) {
          const hop = Math.abs(Math.sin(this.elapsed * 8.5)) * 0.22;
          entity.model.position.y = hop;
        } else if (!entity.animating) {
          entity.model.position.y = 0;
        }
      }
    }
    if (this.catCelebrateTimer > 0) this.catCelebrateTimer = Math.max(0, this.catCelebrateTimer - dt);
    if (this.catCuriousTimer > 0) this.catCuriousTimer = Math.max(0, this.catCuriousTimer - dt);
    const activeProp = this.propEntities.get(this.selectedProp);
    if (this.screen === "playing" && activeProp) {
      this.selectionRing.visible = true;
      this.selectionRing.position.set(
        activeProp.group.position.x,
        activeProp.group.position.y + 0.025,
        activeProp.group.position.z
      );
      const pulse = 1 + Math.sin(this.elapsed * 4.2) * 0.08;
      this.selectionRing.scale.setScalar(pulse);
    } else {
      this.selectionRing.visible = false;
    }
    this.diorama.updateParticles(dt, this.elapsed);
  }
  loop(time) {
    requestAnimationFrame((t) => this.loop(t));
    this.timer.update(time);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.renderer.render(this.scene, this.camera);
  }
  syncStateSnapshot() {
    const placements = {};
    for (const [id, ent] of this.propEntities.entries()) {
      placements[id] = { prep: ent.prep, landmark: ent.landmark };
    }
    const cat = this.propEntities.get("cat");
    const p = cat ? cat.group.position : { x: 0, y: 0, z: 0 };
    const snap = {
      screen: this.screen,
      score: this.score,
      lives: 3,
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      timeOfDay: Number(this.timeOfDay.toFixed(2)),
      selectedProp: this.selectedProp,
      placements,
      player: { x: Number(p.x.toFixed(2)), y: Number(p.y.toFixed(2)), z: Number(p.z.toFixed(2)) }
    };
    if (window.game) {
      window.game.state = snap;
    }
  }
  registerWindowHandle() {
    const handle = {
      state: {
        screen: "title",
        score: 0,
        lives: 3,
        levelIndex: 0,
        levelCount: LEVELS.length,
        timeOfDay: 0,
        selectedProp: "cat",
        placements: {},
        player: { x: 0, y: 0, z: 0 }
      },
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(1 / 60);
        }
        this.syncStateSnapshot();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startGame(),
      selectProp: (p) => this.selectProp(p),
      placeProp: (p, prep, lm) => this.placeProp(p, prep, lm),
      runComfortTest: () => this.runComfortTest(),
      nextLevel: () => this.nextLevel(),
      setTimeOfDay: (v) => this.setTimeOfDay(v)
    };
    window.game = handle;
  }
};
new PawsAndPrepositionsGame();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGlvcmFtYS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9zaGFkZXJXYXJtdXAudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBPcmJpdENvbnRyb2xzIH0gZnJvbSAndGhyZWUvYWRkb25zL2NvbnRyb2xzL09yYml0Q29udHJvbHMuanMnO1xuaW1wb3J0IHsgR0xURkxvYWRlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9sb2FkZXJzL0dMVEZMb2FkZXIuanMnO1xuaW1wb3J0IHsgQ296eUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBidWlsZERpb3JhbWFFbnZpcm9ubWVudCwgY3JlYXRlQ29udGFjdFNoYWRvd0RlY2FsLCB0eXBlIERpb3JhbWFSaWcgfSBmcm9tICcuL2Rpb3JhbWEnO1xuaW1wb3J0IHsgZ2V0TG9jYWxBbmNob3IsIExBTkRNQVJLX0xBQkVMUywgTEVWRUxTLCBQUkVQX0xBQkVMUywgUFJPUF9MQUJFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyB3YXJtdXBTaGFkZXJzIH0gZnJvbSAnLi9zaGFkZXJXYXJtdXAnO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lSGFuZGxlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTGFuZG1hcmtJZCxcbiAgUHJlcG9zaXRpb25JZCxcbiAgUHJvcElkLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IERpb3JhbWFVSSB9IGZyb20gJy4vdWknO1xuXG5pbnRlcmZhY2UgUHJvcEVudGl0eSB7XG4gIGlkOiBQcm9wSWQ7XG4gIGdyb3VwOiBUSFJFRS5Hcm91cDtcbiAgbW9kZWw6IFRIUkVFLk9iamVjdDNEO1xuICBzaGFkb3c6IFRIUkVFLk1lc2g7XG4gIHByZXA6IFByZXBvc2l0aW9uSWQgfCBudWxsO1xuICBsYW5kbWFyazogTGFuZG1hcmtJZCB8IG51bGw7XG4gIC8vIFNtb290aCBhcmMgYW5pbWF0aW9uIHN0YXRlXG4gIGFuaW1hdGluZzogYm9vbGVhbjtcbiAgYW5pbVRpbWU6IG51bWJlcjtcbiAgYW5pbUR1cmF0aW9uOiBudW1iZXI7XG4gIHN0YXJ0UG9zOiBUSFJFRS5WZWN0b3IzO1xuICBlbmRQb3M6IFRIUkVFLlZlY3RvcjM7XG4gIGFyY0hlaWdodDogbnVtYmVyO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgLy8gQ2F0LXNwZWNpZmljIGFydGljdWxhdGVkIHBpdm90c1xuICBoZWFkUGl2b3Q/OiBUSFJFRS5PYmplY3QzRDtcbiAgdGFpbFBpdm90PzogVEhSRUUuT2JqZWN0M0Q7XG59XG5cbmNsYXNzIFBhd3NBbmRQcmVwb3NpdGlvbnNHYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBwcml2YXRlIHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgcHJpdmF0ZSBjYW1lcmE6IFRIUkVFLlBlcnNwZWN0aXZlQ2FtZXJhO1xuICBwcml2YXRlIGNvbnRyb2xzOiBPcmJpdENvbnRyb2xzO1xuICBwcml2YXRlIHRpbWVyID0gbmV3IFRIUkVFLlRpbWVyKCk7XG4gIHByaXZhdGUgZGlvcmFtYTogRGlvcmFtYVJpZztcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBDb3p5QXVkaW8oKTtcbiAgcHJpdmF0ZSB1aTogRGlvcmFtYVVJO1xuXG4gIC8vIExvYWRlZCBHTEIgdGVtcGxhdGVzXG4gIHByaXZhdGUgdGVtcGxhdGVzID0gbmV3IE1hcDxzdHJpbmcsIFRIUkVFLk9iamVjdDNEPigpO1xuICBwcml2YXRlIGxldmVsR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBwcm9wRW50aXRpZXMgPSBuZXcgTWFwPFByb3BJZCwgUHJvcEVudGl0eT4oKTtcbiAgcHJpdmF0ZSBsYW5kbWFya05vZGVzID0gbmV3IE1hcDxMYW5kbWFya0lkLCBUSFJFRS5PYmplY3QzRD4oKTtcbiAgcHJpdmF0ZSBsYW1wV29ybGRQb3NpdGlvbnM6IFRIUkVFLlZlY3RvcjNbXSA9IFtdO1xuICBwcml2YXRlIGxhbXBTaGFkZU1hdGVyaWFsczogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWxbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGlvblJpbmc6IFRIUkVFLk1lc2g7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSB0aW1lT2ZEYXkgPSAwLjA7XG4gIHByaXZhdGUgdGFyZ2V0VGltZU9mRGF5ID0gMC4wO1xuXG4gIC8vIFBocmFzZSBidWlsZGVyIHNlbGVjdGlvbiBmb3IgY3VycmVudCBwcm9wXG4gIHByaXZhdGUgc2VsZWN0ZWRQcm9wOiBQcm9wSWQgPSAnY2F0JztcbiAgcHJpdmF0ZSBkcmFmdFByZXA6IFByZXBvc2l0aW9uSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFmdExhbmRtYXJrOiBMYW5kbWFya0lkIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2F0IHJlYWN0aW9uIGFuaW1hdGlvbiB0aW1lcnNcbiAgcHJpdmF0ZSBjYXRDZWxlYnJhdGVUaW1lciA9IDA7XG4gIHByaXZhdGUgY2F0Q3VyaW91c1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBsZXZlbENsZWFyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtb2RhbFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgZGVmYXVsdENhbVBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKDUuOSwgNS4yLCA2LjMpO1xuICBwcml2YXRlIHJlYWRvbmx5IGRlZmF1bHRUYXJnZXQgPSBuZXcgVEhSRUUuVmVjdG9yMygwLjAsIDAuMjUsIDAuMTUpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBUSFJFRS5XZWJHTFJlbmRlcmVyKHsgY2FudmFzOiB0aGlzLmNhbnZhcywgYW50aWFsaWFzOiB0cnVlLCBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyB9KTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFBpeGVsUmF0aW8oTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMikpO1xuICAgIHRoaXMucmVuZGVyZXIub3V0cHV0Q29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmcgPSBUSFJFRS5BQ0VTRmlsbWljVG9uZU1hcHBpbmc7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZ0V4cG9zdXJlID0gMS4wNjtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC5lbmFibGVkID0gdHJ1ZTtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC50eXBlID0gVEhSRUUuUENGU2hhZG93TWFwO1xuXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBUSFJFRS5TY2VuZSgpO1xuICAgIHRoaXMuY2FtZXJhID0gbmV3IFRIUkVFLlBlcnNwZWN0aXZlQ2FtZXJhKDM4LCB3aW5kb3cuaW5uZXJXaWR0aCAvIHdpbmRvdy5pbm5lckhlaWdodCwgMC4xLCAxMDApO1xuICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLmNvcHkodGhpcy5kZWZhdWx0Q2FtUG9zKTtcblxuICAgIHRoaXMuY29udHJvbHMgPSBuZXcgT3JiaXRDb250cm9scyh0aGlzLmNhbWVyYSwgdGhpcy5jYW52YXMpO1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlRGFtcGluZyA9IHRydWU7XG4gICAgdGhpcy5jb250cm9scy5kYW1waW5nRmFjdG9yID0gMC4wNztcbiAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5jb3B5KHRoaXMuZGVmYXVsdFRhcmdldCk7XG4gICAgdGhpcy5jb250cm9scy5taW5EaXN0YW5jZSA9IDQuNjtcbiAgICB0aGlzLmNvbnRyb2xzLm1heERpc3RhbmNlID0gMTIuMDtcbiAgICB0aGlzLmNvbnRyb2xzLm1pblBvbGFyQW5nbGUgPSAwLjI4O1xuICAgIHRoaXMuY29udHJvbHMubWF4UG9sYXJBbmdsZSA9IE1hdGguUEkgKiAwLjQ1NTtcbiAgICB0aGlzLmNvbnRyb2xzLmVuYWJsZVBhbiA9IGZhbHNlO1xuXG4gICAgdGhpcy5kaW9yYW1hID0gYnVpbGREaW9yYW1hRW52aXJvbm1lbnQodGhpcy5zY2VuZSk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5sZXZlbEdyb3VwKTtcblxuICAgIC8vIFN1YnRsZSBnbG93aW5nIHNlbGVjdGlvbiByaW5nIHRoYXQgc2l0cyB1bmRlciB0aGUgY3VycmVudGx5IHNlbGVjdGVkIHByb3BcbiAgICBjb25zdCByaW5nR2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjMyLCAwLjQwLCAzMik7XG4gICAgcmluZ0dlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgY29uc3QgcmluZ01hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyNmZmJlNGYnLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjc4LFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgIH0pO1xuICAgIHRoaXMuc2VsZWN0aW9uUmluZyA9IG5ldyBUSFJFRS5NZXNoKHJpbmdHZW8sIHJpbmdNYXQpO1xuICAgIHRoaXMuc2VsZWN0aW9uUmluZy5wb3NpdGlvbi55ID0gMC4wMjU7XG4gICAgdGhpcy5zZWxlY3Rpb25SaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnNlbGVjdGlvblJpbmcpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBEaW9yYW1hVUkoe1xuICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uU2VsZWN0UHJvcDogKHByb3BJZCkgPT4gdGhpcy5zZWxlY3RQcm9wKHByb3BJZCksXG4gICAgICBvblNlbGVjdFByZXA6IChwcmVwKSA9PiB0aGlzLm9uUGlja1ByZXBvc2l0aW9uKHByZXApLFxuICAgICAgb25TZWxlY3RMYW5kbWFyazogKGxtKSA9PiB0aGlzLm9uUGlja0xhbmRtYXJrKGxtKSxcbiAgICAgIG9uQ29tZm9ydFRlc3Q6ICgpID0+IHRoaXMucnVuQ29tZm9ydFRlc3QoKSxcbiAgICAgIG9uVG9nZ2xlVGltZTogKCkgPT4gdGhpcy50b2dnbGVEYXlOaWdodCgpLFxuICAgICAgb25SZXNldENhbWVyYTogKCkgPT4gdGhpcy5yZXNldENhbWVyYSgpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uTW9kYWxOZXh0OiAoKSA9PiB0aGlzLmhhbmRsZU1vZGFsTmV4dCgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5vblJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLm9uUmVzaXplKCkpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIH0pO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuYm9vdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IGxvYWRlciA9IG5ldyBHTFRGTG9hZGVyKCk7XG4gICAgY29uc3QgW2NhdEdsdGYsIHByb3BzR2x0ZiwgZnVybkdsdGZdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9jYXQuZ2xiJyksXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL3Byb3BzLmdsYicpLFxuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9mdXJuaXR1cmUuZ2xiJyksXG4gICAgICB0aGlzLmF1ZGlvLmluaXQoKSxcbiAgICBdKTtcblxuICAgIGNvbnN0IHJlZ2lzdGVyQ2hpbGRyZW4gPSAocm9vdDogVEhSRUUuT2JqZWN0M0QpID0+IHtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2Ygcm9vdC5jaGlsZHJlbikge1xuICAgICAgICBjaGlsZC50cmF2ZXJzZSgobm9kZSkgPT4ge1xuICAgICAgICAgIGlmIChub2RlIGluc3RhbmNlb2YgVEhSRUUuTWVzaCkge1xuICAgICAgICAgICAgbm9kZS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgICAgIG5vZGUucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy50ZW1wbGF0ZXMuc2V0KGNoaWxkLm5hbWUsIGNoaWxkKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgcmVnaXN0ZXJDaGlsZHJlbihjYXRHbHRmLnNjZW5lKTtcbiAgICByZWdpc3RlckNoaWxkcmVuKHByb3BzR2x0Zi5zY2VuZSk7XG4gICAgcmVnaXN0ZXJDaGlsZHJlbihmdXJuR2x0Zi5zY2VuZSk7XG5cbiAgICAvLyBMb2FkIFJvb20gMSBiZWhpbmQgdGhlIGxpdmUgdGl0bGUgc2NyZWVuIHNvIHRoZSBkaW9yYW1hIGlzIGltbWVkaWF0ZWx5IGFsaXZlIVxuICAgIHRoaXMubG9hZExldmVsKDAsIHRydWUpO1xuICAgIHRoaXMudWkudXBkYXRlTXV0ZUJ1dHRvbih0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICAvLyBBc3luYyBXZWJHTDIgc2hhZGVyIHdhcm0tdXAgYmVmb3JlIGVuYWJsaW5nIFN0YXJ0IENUQVxuICAgIGF3YWl0IHdhcm11cFNoYWRlcnMoe1xuICAgICAgcmVuZGVyZXI6IHRoaXMucmVuZGVyZXIsXG4gICAgICBzY2VuZTogdGhpcy5zY2VuZSxcbiAgICAgIGNhbWVyYTogdGhpcy5jYW1lcmEsXG4gICAgICB0ZXh0dXJlczogdGhpcy5kaW9yYW1hLnRleHR1cmVzLFxuICAgIH0pO1xuXG4gICAgdGhpcy51aS5zZXRSZWFkeSgpO1xuICAgIHRoaXMudGltZXIucmVzZXQoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIG9uUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FtZXJhLmFzcGVjdCA9IHcgLyBNYXRoLm1heCgxLCBoKTtcbiAgICAvLyBTbGlnaHRseSB3aWRlciBGT1Ygb24gcG9ydHJhaXQgLyBuYXJyb3cgdmlld3BvcnRzIHNvIHRoZSBmdWxsIG1pbmlhdHVyZSByb29tIHN0YXlzIGZyYW1lZFxuICAgIHRoaXMuY2FtZXJhLmZvdiA9IHcgPCBoID8gNDggOiB3IDwgOTAwID8gNDIgOiAzODtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRTaXplKHcsIGgsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvbmVUZW1wbGF0ZShuYW1lOiBzdHJpbmcpOiBUSFJFRS5PYmplY3QzRCB7XG4gICAgY29uc3Qgc3JjID0gdGhpcy50ZW1wbGF0ZXMuZ2V0KG5hbWUpO1xuICAgIGlmICghc3JjKSB7XG4gICAgICByZXR1cm4gbmV3IFRIUkVFLk1lc2goXG4gICAgICAgIG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjQsIDAuNCwgMC40KSxcbiAgICAgICAgbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgY29sb3I6ICcjZDhhMDZhJyB9KVxuICAgICAgKTtcbiAgICB9XG4gICAgY29uc3QgY2xvbmUgPSBzcmMuY2xvbmUodHJ1ZSk7XG4gICAgLy8gQ2xvbmUgbWF0ZXJpYWxzIG9uIGxhbXAgc2hhZGVzIHNvIGVtaXNzaXZlIGludGVuc2l0eSBjYW4gYmUgYW5pbWF0ZWQgY2xlYW5seVxuICAgIGNsb25lLnRyYXZlcnNlKChub2RlKSA9PiB7XG4gICAgICBpZiAobm9kZSBpbnN0YW5jZW9mIFRIUkVFLk1lc2gpIHtcbiAgICAgICAgbm9kZS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgbm9kZS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgaWYgKG5vZGUubmFtZSA9PT0gJ0xhbXBTaGFkZScgfHwgbm9kZS5uYW1lID09PSAnTGFtcEdsb3cnKSB7XG4gICAgICAgICAgbm9kZS5tYXRlcmlhbCA9IChub2RlLm1hdGVyaWFsIGFzIFRIUkVFLk1hdGVyaWFsKS5jbG9uZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gICAgcmV0dXJuIGNsb25lO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVMYW5kbWFya05vZGUoaWQ6IExhbmRtYXJrSWQpOiBUSFJFRS5PYmplY3QzRCB7XG4gICAgY29uc3QgZ3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICBncm91cC5uYW1lID0gYExhbmRtYXJrXyR7aWR9YDtcblxuICAgIGlmIChpZCA9PT0gJ29ha190YWJsZScpIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmNsb25lVGVtcGxhdGUoJ09ha1RhYmxlJyk7XG4gICAgICBncm91cC5hZGQobSk7XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gJ2Jvb2tzaGVsZicpIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmNsb25lVGVtcGxhdGUoJ0Jvb2tzaGVsZicpO1xuICAgICAgbS5yb3RhdGlvbi55ID0gTWF0aC5QSTsgLy8gT3BlbiBzaGVsdmVzIGZhY2UgK1pcbiAgICAgIGdyb3VwLmFkZChtKTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAnY3VzaGlvbicpIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmNsb25lVGVtcGxhdGUoJ0N1c2hpb24nKTtcbiAgICAgIGdyb3VwLmFkZChtKTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAnd29vZGVuX2JyaWRnZScpIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmNsb25lVGVtcGxhdGUoJ1dvb2RlbkJyaWRnZScpO1xuICAgICAgZ3JvdXAuYWRkKG0pO1xuICAgIH0gZWxzZSBpZiAoaWQgPT09ICd0cmVhc3VyZV9jaGVzdCcpIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmNsb25lVGVtcGxhdGUoJ1RyZWFzdXJlQ2hlc3QnKTtcbiAgICAgIG0ucm90YXRpb24ueSA9IE1hdGguUEk7IC8vIExvY2sgJiBvcGVuIGludGVyaW9yIGZhY2UgK1pcbiAgICAgIGdyb3VwLmFkZChtKTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAndHdpbl9sYW1wcycpIHtcbiAgICAgIC8vIENvenkgbG93IG9hayBjb25zb2xlIHRhYmxlIHdpdGggdHdvIG1hdGNoaW5nIFRhYmxlTGFtcHMgb24gZWl0aGVyIGVuZFxuICAgICAgY29uc3QgY29uc29sZVRvcCA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgICBuZXcgVEhSRUUuQm94R2VvbWV0cnkoMi4wNSwgMC4wOCwgMC42OCksXG4gICAgICAgIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAnIzhhNWIzNicsIHJvdWdobmVzczogMC41NiB9KVxuICAgICAgKTtcbiAgICAgIGNvbnNvbGVUb3AucG9zaXRpb24uc2V0KDAsIDAuMzAsIDApO1xuICAgICAgY29uc29sZVRvcC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgIGNvbnNvbGVUb3AucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICBncm91cC5hZGQoY29uc29sZVRvcCk7XG5cbiAgICAgIGNvbnN0IGxlZ01hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAnIzYzM2UyMicsIHJvdWdobmVzczogMC42MiB9KTtcbiAgICAgIGZvciAoY29uc3QgW2x4LCBsel0gb2YgW1stMC44OCwgLTAuMjRdLCBbMC44OCwgLTAuMjRdLCBbLTAuODgsIDAuMjRdLCBbMC44OCwgMC4yNF1dKSB7XG4gICAgICAgIGNvbnN0IGxlZyA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjEwLCAwLjI4LCAwLjEwKSwgbGVnTWF0KTtcbiAgICAgICAgbGVnLnBvc2l0aW9uLnNldChseCwgMC4xNCwgbHopO1xuICAgICAgICBsZWcuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICAgIGxlZy5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgZ3JvdXAuYWRkKGxlZyk7XG4gICAgICB9XG5cbiAgICAgIGZvciAoY29uc3Qgc2lkZVggb2YgWy0wLjY4LCAwLjY4XSkge1xuICAgICAgICBjb25zdCBsYW1wID0gdGhpcy5jbG9uZVRlbXBsYXRlKCdUYWJsZUxhbXAnKTtcbiAgICAgICAgbGFtcC5wb3NpdGlvbi5zZXQoc2lkZVgsIDAuMzQsIDApO1xuICAgICAgICBsYW1wLnRyYXZlcnNlKChub2RlKSA9PiB7XG4gICAgICAgICAgaWYgKG5vZGUgaW5zdGFuY2VvZiBUSFJFRS5NZXNoICYmIChub2RlLm5hbWUgPT09ICdMYW1wU2hhZGUnIHx8IG5vZGUubmFtZSA9PT0gJ0xhbXBHbG93JykpIHtcbiAgICAgICAgICAgIGlmIChub2RlLm1hdGVyaWFsIGluc3RhbmNlb2YgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwpIHtcbiAgICAgICAgICAgICAgdGhpcy5sYW1wU2hhZGVNYXRlcmlhbHMucHVzaChub2RlLm1hdGVyaWFsKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgICBncm91cC5hZGQobGFtcCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGdyb3VwO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQcm9wRW50aXR5KGlkOiBQcm9wSWQpOiBQcm9wRW50aXR5IHtcbiAgICBjb25zdCBncm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIGdyb3VwLm5hbWUgPSBgUHJvcF8ke2lkfWA7XG5cbiAgICBsZXQgdGVtcGxhdGVOYW1lID0gJ0N1cmlvdXNDYXQnO1xuICAgIGxldCBzY2FsZSA9IDEuMDtcbiAgICBsZXQgc2hhZG93UmFkaXVzID0gMC4zNDtcbiAgICBsZXQgZmFjZUZvcndhcmQgPSBmYWxzZTtcblxuICAgIGlmIChpZCA9PT0gJ2NhdCcpIHtcbiAgICAgIHRlbXBsYXRlTmFtZSA9ICdDdXJpb3VzQ2F0JztcbiAgICAgIHNjYWxlID0gMC45NjtcbiAgICAgIHNoYWRvd1JhZGl1cyA9IDAuMzY7XG4gICAgICBmYWNlRm9yd2FyZCA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gJ2tleScpIHtcbiAgICAgIHRlbXBsYXRlTmFtZSA9ICdHb2xkZW5LZXknO1xuICAgICAgc2NhbGUgPSAxLjE1O1xuICAgICAgc2hhZG93UmFkaXVzID0gMC4yNjtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAneWFybicpIHtcbiAgICAgIHRlbXBsYXRlTmFtZSA9ICdZYXJuQmFsbCc7XG4gICAgICBzY2FsZSA9IDEuMDg7XG4gICAgICBzaGFkb3dSYWRpdXMgPSAwLjI2O1xuICAgIH0gZWxzZSBpZiAoaWQgPT09ICd0ZWFjdXAnKSB7XG4gICAgICB0ZW1wbGF0ZU5hbWUgPSAnVGVhY3VwJztcbiAgICAgIHNjYWxlID0gMS4xMjtcbiAgICAgIHNoYWRvd1JhZGl1cyA9IDAuMjY7XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gJ211c2ljYm94Jykge1xuICAgICAgdGVtcGxhdGVOYW1lID0gJ011c2ljQm94JztcbiAgICAgIHNjYWxlID0gMS4wODtcbiAgICAgIHNoYWRvd1JhZGl1cyA9IDAuMjg7XG4gICAgICBmYWNlRm9yd2FyZCA9IHRydWU7XG4gICAgfVxuXG4gICAgY29uc3QgbW9kZWwgPSB0aGlzLmNsb25lVGVtcGxhdGUodGVtcGxhdGVOYW1lKTtcbiAgICBtb2RlbC5zY2FsZS5zZXRTY2FsYXIoc2NhbGUpO1xuICAgIGlmIChmYWNlRm9yd2FyZCkge1xuICAgICAgbW9kZWwucm90YXRpb24ueSA9IE1hdGguUEk7XG4gICAgfVxuICAgIGdyb3VwLmFkZChtb2RlbCk7XG5cbiAgICBjb25zdCBzaGFkb3cgPSBjcmVhdGVDb250YWN0U2hhZG93RGVjYWwoc2hhZG93UmFkaXVzKTtcbiAgICBncm91cC5hZGQoc2hhZG93KTtcblxuICAgIGNvbnN0IGhlYWRQaXZvdCA9IGlkID09PSAnY2F0JyA/IG1vZGVsLmdldE9iamVjdEJ5TmFtZSgnSGVhZFBpdm90JykgPz8gdW5kZWZpbmVkIDogdW5kZWZpbmVkO1xuICAgIGNvbnN0IHRhaWxQaXZvdCA9IGlkID09PSAnY2F0JyA/IG1vZGVsLmdldE9iamVjdEJ5TmFtZSgnVGFpbFBpdm90JykgPz8gdW5kZWZpbmVkIDogdW5kZWZpbmVkO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGlkLFxuICAgICAgZ3JvdXAsXG4gICAgICBtb2RlbCxcbiAgICAgIHNoYWRvdyxcbiAgICAgIHByZXA6IG51bGwsXG4gICAgICBsYW5kbWFyazogbnVsbCxcbiAgICAgIGFuaW1hdGluZzogZmFsc2UsXG4gICAgICBhbmltVGltZTogMCxcbiAgICAgIGFuaW1EdXJhdGlvbjogMC40NixcbiAgICAgIHN0YXJ0UG9zOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgICAgZW5kUG9zOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgICAgYXJjSGVpZ2h0OiAwLjYsXG4gICAgICBiYXNlU2NhbGU6IHNjYWxlLFxuICAgICAgaGVhZFBpdm90LFxuICAgICAgdGFpbFBpdm90LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCBpbnN0YW50VGltZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICB0aGlzLmxldmVsQ2xlYXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuY2F0Q2VsZWJyYXRlVGltZXIgPSAwO1xuICAgIHRoaXMuY2F0Q3VyaW91c1RpbWVyID0gMDtcbiAgICBpZiAodGhpcy5tb2RhbFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5tb2RhbFRpbWVvdXQpO1xuICAgICAgdGhpcy5tb2RhbFRpbWVvdXQgPSBudWxsO1xuICAgIH1cblxuICAgIC8vIENsZWFyIHByZXZpb3VzIHJvb20gZW50aXRpZXNcbiAgICB3aGlsZSAodGhpcy5sZXZlbEdyb3VwLmNoaWxkcmVuLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMubGV2ZWxHcm91cC5yZW1vdmUodGhpcy5sZXZlbEdyb3VwLmNoaWxkcmVuWzBdKTtcbiAgICB9XG4gICAgdGhpcy5wcm9wRW50aXRpZXMuY2xlYXIoKTtcbiAgICB0aGlzLmxhbmRtYXJrTm9kZXMuY2xlYXIoKTtcbiAgICB0aGlzLmxhbXBXb3JsZFBvc2l0aW9ucyA9IFtdO1xuICAgIHRoaXMubGFtcFNoYWRlTWF0ZXJpYWxzID0gW107XG5cbiAgICAvLyBTaG93IGJsdWUgY3JlZWsgcnVubmVyIHJ1ZyBvbmx5IHdoZW4gdGhlIHdvb2RlbiBicmlkZ2UgaXMgaW4gdGhpcyByb29tXG4gICAgY29uc3QgaGFzQnJpZGdlID0gbGV2ZWwubGFuZG1hcmtzLnNvbWUoKGwpID0+IGwuaWQgPT09ICd3b29kZW5fYnJpZGdlJyk7XG4gICAgdGhpcy5kaW9yYW1hLnJpdmVyUnVnLnZpc2libGUgPSBoYXNCcmlkZ2U7XG5cbiAgICAvLyBTcGF3biBsYW5kbWFya3NcbiAgICBmb3IgKGNvbnN0IGxtIG9mIGxldmVsLmxhbmRtYXJrcykge1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuY3JlYXRlTGFuZG1hcmtOb2RlKGxtLmlkKTtcbiAgICAgIG5vZGUucG9zaXRpb24uc2V0KGxtLnBvc2l0aW9uLngsIGxtLnBvc2l0aW9uLnksIGxtLnBvc2l0aW9uLnopO1xuICAgICAgaWYgKGxtLnJvdGF0aW9uWSkgbm9kZS5yb3RhdGlvbi55ID0gbG0ucm90YXRpb25ZO1xuICAgICAgdGhpcy5sZXZlbEdyb3VwLmFkZChub2RlKTtcbiAgICAgIHRoaXMubGFuZG1hcmtOb2Rlcy5zZXQobG0uaWQsIG5vZGUpO1xuXG4gICAgICBpZiAobG0uaWQgPT09ICd0d2luX2xhbXBzJykge1xuICAgICAgICB0aGlzLmxhbXBXb3JsZFBvc2l0aW9ucy5wdXNoKFxuICAgICAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKGxtLnBvc2l0aW9uLnggLSAwLjY4LCBsbS5wb3NpdGlvbi55ICsgMS4wLCBsbS5wb3NpdGlvbi56KSxcbiAgICAgICAgICBuZXcgVEhSRUUuVmVjdG9yMyhsbS5wb3NpdGlvbi54ICsgMC42OCwgbG0ucG9zaXRpb24ueSArIDEuMCwgbG0ucG9zaXRpb24ueilcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBtb3ZhYmxlIHByb3BzIGF0IHRoZWlyIHN0YXJ0aW5nIGZsb29yIHBvc2l0aW9uc1xuICAgIGZvciAoY29uc3QgcHJvcElkIG9mIGxldmVsLnByb3BzKSB7XG4gICAgICBjb25zdCBlbnRpdHkgPSB0aGlzLmNyZWF0ZVByb3BFbnRpdHkocHJvcElkKTtcbiAgICAgIGNvbnN0IGluaXRQb3MgPSBsZXZlbC5pbml0aWFsUG9zaXRpb25zW3Byb3BJZF0gPz8geyB4OiAxLjIsIHk6IDAsIHo6IDEuMiB9O1xuICAgICAgZW50aXR5Lmdyb3VwLnBvc2l0aW9uLnNldChpbml0UG9zLngsIGluaXRQb3MueSwgaW5pdFBvcy56KTtcbiAgICAgIHRoaXMubGV2ZWxHcm91cC5hZGQoZW50aXR5Lmdyb3VwKTtcbiAgICAgIHRoaXMucHJvcEVudGl0aWVzLnNldChwcm9wSWQsIGVudGl0eSk7XG4gICAgfVxuXG4gICAgLy8gU2V0IGluaXRpYWwgRGF5LXRvLU5pZ2h0IGF0bW9zcGhlcmUgdGFyZ2V0XG4gICAgdGhpcy50YXJnZXRUaW1lT2ZEYXkgPSBsZXZlbC50aW1lT2ZEYXk7XG4gICAgaWYgKGluc3RhbnRUaW1lKSB7XG4gICAgICB0aGlzLnRpbWVPZkRheSA9IGxldmVsLnRpbWVPZkRheTtcbiAgICB9XG4gICAgdGhpcy51aS51cGRhdGVUaW1lQnV0dG9uKHRoaXMudGFyZ2V0VGltZU9mRGF5KTtcblxuICAgIC8vIFNlbGVjdCBmaXJzdCBwcm9wIGluIHRoZSBsZXZlbFxuICAgIHRoaXMuc2VsZWN0ZWRQcm9wID0gbGV2ZWwucHJvcHNbMF07XG4gICAgdGhpcy5kcmFmdFByZXAgPSBudWxsO1xuICAgIHRoaXMuZHJhZnRMYW5kbWFyayA9IG51bGw7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICB0aGlzLnN5bmNTdGF0ZVNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMudWkucmVuZGVyTGV2ZWwoXG4gICAgICBsZXZlbCxcbiAgICAgIHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIExFVkVMUy5sZW5ndGgsXG4gICAgICB0aGlzLnNjb3JlLFxuICAgICAgdGhpcy5zZWxlY3RlZFByb3AsXG4gICAgICB0aGlzLmRyYWZ0UHJlcCxcbiAgICAgIHRoaXMuZHJhZnRMYW5kbWFya1xuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudWkuc2hvd0dhbWVwbGF5KCk7XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgZmFsc2UpO1xuICAgIHRoaXMucmVzZXRDYW1lcmEoKTtcbiAgICB0aGlzLnN5bmNTdGF0ZVNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0UHJvcChwcm9wSWQ6IFByb3BJZCk6IHZvaWQge1xuICAgIGNvbnN0IGVudGl0eSA9IHRoaXMucHJvcEVudGl0aWVzLmdldChwcm9wSWQpO1xuICAgIGlmICghZW50aXR5KSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zZWxlY3RlZFByb3AgPSBwcm9wSWQ7XG4gICAgdGhpcy5kcmFmdFByZXAgPSBlbnRpdHkucHJlcDtcbiAgICB0aGlzLmRyYWZ0TGFuZG1hcmsgPSBlbnRpdHkubGFuZG1hcms7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICB0aGlzLnN5bmNTdGF0ZVNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIG9uUGlja1ByZXBvc2l0aW9uKHByZXA6IFByZXBvc2l0aW9uSWQpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLmRyYWZ0UHJlcCA9IHByZXA7XG4gICAgLy8gSWYgYSBsYW5kbWFyayBpcyBhbHJlYWR5IGNob3NlbiwgaW1tZWRpYXRlbHkgc25hcCB0aGUgcHJvcCFcbiAgICBpZiAodGhpcy5kcmFmdExhbmRtYXJrKSB7XG4gICAgICB0aGlzLnBsYWNlUHJvcCh0aGlzLnNlbGVjdGVkUHJvcCwgdGhpcy5kcmFmdFByZXAsIHRoaXMuZHJhZnRMYW5kbWFyayk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEF1dG8tc2VsZWN0IHRoZSBmaXJzdCBsYW5kbWFyayBpZiBvbmx5IDEgZXhpc3RzLCBvdGhlcndpc2Ugd2FpdCBmb3IgbGFuZG1hcmsgdGFwXG4gICAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgICAgaWYgKGxldmVsLmxhbmRtYXJrcy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgdGhpcy5kcmFmdExhbmRtYXJrID0gbGV2ZWwubGFuZG1hcmtzWzBdLmlkO1xuICAgICAgICB0aGlzLnBsYWNlUHJvcCh0aGlzLnNlbGVjdGVkUHJvcCwgdGhpcy5kcmFmdFByZXAsIHRoaXMuZHJhZnRMYW5kbWFyayk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25QaWNrTGFuZG1hcmsobGFuZG1hcms6IExhbmRtYXJrSWQpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLmRyYWZ0TGFuZG1hcmsgPSBsYW5kbWFyaztcbiAgICBpZiAodGhpcy5kcmFmdFByZXApIHtcbiAgICAgIHRoaXMucGxhY2VQcm9wKHRoaXMuc2VsZWN0ZWRQcm9wLCB0aGlzLmRyYWZ0UHJlcCwgdGhpcy5kcmFmdExhbmRtYXJrKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxhY2VQcm9wKHByb3BJZDogUHJvcElkLCBwcmVwOiBQcmVwb3NpdGlvbklkLCBsYW5kbWFyazogTGFuZG1hcmtJZCk6IHZvaWQge1xuICAgIGNvbnN0IGVudGl0eSA9IHRoaXMucHJvcEVudGl0aWVzLmdldChwcm9wSWQpO1xuICAgIGNvbnN0IGxtTm9kZSA9IHRoaXMubGFuZG1hcmtOb2Rlcy5nZXQobGFuZG1hcmspO1xuICAgIGlmICghZW50aXR5IHx8ICFsbU5vZGUpIHJldHVybjtcblxuICAgIHRoaXMuc2VsZWN0ZWRQcm9wID0gcHJvcElkO1xuICAgIHRoaXMuZHJhZnRQcmVwID0gcHJlcDtcbiAgICB0aGlzLmRyYWZ0TGFuZG1hcmsgPSBsYW5kbWFyaztcblxuICAgIGNvbnN0IGFuY2hvciA9IGdldExvY2FsQW5jaG9yKGxhbmRtYXJrLCBwcmVwKTtcbiAgICBjb25zdCBsb2NhbFZlYyA9IG5ldyBUSFJFRS5WZWN0b3IzKGFuY2hvci5wb3MueCwgYW5jaG9yLnBvcy55LCBhbmNob3IucG9zLnopO1xuXG4gICAgLy8gQXBwbHkgbGFuZG1hcmsgcm90YXRpb24gJiB3b3JsZCB0cmFuc2xhdGlvblxuICAgIGxtTm9kZS51cGRhdGVNYXRyaXhXb3JsZCh0cnVlKTtcbiAgICBjb25zdCB3b3JsZFRhcmdldCA9IGxvY2FsVmVjLmFwcGx5TWF0cml4NChsbU5vZGUubWF0cml4V29ybGQpO1xuXG4gICAgLy8gU2xpZ2h0IG9mZnNldCBpZiBhbm90aGVyIHByb3AgaXMgYWxyZWFkeSBzaXR0aW5nIG9uIHRoZSBleGFjdCBzYW1lIHNwb3RcbiAgICBmb3IgKGNvbnN0IFtvdGhlcklkLCBvdGhlcl0gb2YgdGhpcy5wcm9wRW50aXRpZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAob3RoZXJJZCAhPT0gcHJvcElkICYmIG90aGVyLnByZXAgPT09IHByZXAgJiYgb3RoZXIubGFuZG1hcmsgPT09IGxhbmRtYXJrKSB7XG4gICAgICAgIHdvcmxkVGFyZ2V0LnggKz0gMC4zNDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBlbnRpdHkucHJlcCA9IHByZXA7XG4gICAgZW50aXR5LmxhbmRtYXJrID0gbGFuZG1hcms7XG4gICAgZW50aXR5LnN0YXJ0UG9zLmNvcHkoZW50aXR5Lmdyb3VwLnBvc2l0aW9uKTtcbiAgICBlbnRpdHkuZW5kUG9zLmNvcHkod29ybGRUYXJnZXQpO1xuICAgIGVudGl0eS5hbmltVGltZSA9IDA7XG4gICAgZW50aXR5LmFuaW1EdXJhdGlvbiA9IGFuY2hvci5hcmNPdmVyQnJpZGdlID8gMC42NSA6IDAuNDQ7XG4gICAgZW50aXR5LmFyY0hlaWdodCA9IGFuY2hvci5hcmNPdmVyQnJpZGdlID8gMC45NSA6IDAuNTU7XG4gICAgZW50aXR5LmFuaW1hdGluZyA9IHRydWU7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTbmFwKCk7XG4gICAgaWYgKHByb3BJZCA9PT0gJ2NhdCcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheU1lb3coKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICB0aGlzLnN5bmNTdGF0ZVNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgcnVuQ29tZm9ydFRlc3QoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5sZXZlbENsZWFyZWQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIGNvbnN0IG1pc3Npbmc6IHN0cmluZ1tdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGdvYWwgb2YgbGV2ZWwuZ29hbHMpIHtcbiAgICAgIGNvbnN0IGVudGl0eSA9IHRoaXMucHJvcEVudGl0aWVzLmdldChnb2FsLnByb3BJZCk7XG4gICAgICBpZiAoIWVudGl0eSB8fCBlbnRpdHkucHJlcCAhPT0gZ29hbC5wcmVwIHx8IGVudGl0eS5sYW5kbWFyayAhPT0gZ29hbC5sYW5kbWFyaykge1xuICAgICAgICBpZiAoIWVudGl0eSB8fCAhZW50aXR5LnByZXAgfHwgIWVudGl0eS5sYW5kbWFyaykge1xuICAgICAgICAgIG1pc3NpbmcucHVzaChcbiAgICAgICAgICAgIGBQbGFjZSB0aGUgJHtQUk9QX0xBQkVMU1tnb2FsLnByb3BJZF19ICR7UFJFUF9MQUJFTFNbZ29hbC5wcmVwXX0gJHtMQU5ETUFSS19MQUJFTFNbZ29hbC5sYW5kbWFya119LmBcbiAgICAgICAgICApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIG1pc3NpbmcucHVzaChcbiAgICAgICAgICAgIGBUaGUgJHtQUk9QX0xBQkVMU1tnb2FsLnByb3BJZF19IGlzICR7UFJFUF9MQUJFTFNbZW50aXR5LnByZXBdfSAke0xBTkRNQVJLX0xBQkVMU1tlbnRpdHkubGFuZG1hcmtdfSBcdTIwMTQgdHJ5ICR7UFJFUF9MQUJFTFNbZ29hbC5wcmVwXX0gJHtMQU5ETUFSS19MQUJFTFNbZ29hbC5sYW5kbWFya119IWBcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKG1pc3NpbmcubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBTVUNDRVNTIVxuICAgICAgdGhpcy5sZXZlbENsZWFyZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICB0aGlzLmNhdENlbGVicmF0ZVRpbWVyID0gMi40O1xuICAgICAgdGhpcy5hdWRpby5wbGF5UHVycigpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3VjY2VzcygpO1xuXG4gICAgICBjb25zdCBjYXQgPSB0aGlzLnByb3BFbnRpdGllcy5nZXQoJ2NhdCcpO1xuICAgICAgY29uc3Qgb3JpZ2luID0gY2F0ID8gY2F0Lmdyb3VwLnBvc2l0aW9uIDogbmV3IFRIUkVFLlZlY3RvcjMoMCwgMC41LCAwKTtcbiAgICAgIHRoaXMuZGlvcmFtYS50cmlnZ2VyQ2VsZWJyYXRpb24ob3JpZ2luKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdQdXJyLWZlY3QgcGxhY2VtZW50ISBUaGUgY3VyaW91cyBjYXQgYXBwcm92ZXMhJywgJ3N1Y2Nlc3MnLCAyNjAwKTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICB0aGlzLnN5bmNTdGF0ZVNuYXBzaG90KCk7XG5cbiAgICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLmxldmVsSW5kZXggPj0gTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgICB0aGlzLm1vZGFsVGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgaWYgKGlzRmluYWwpIHtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgdGhpcy51aS5zaG93TW9kYWwoXG4gICAgICAgICAgICAnTWFzdGVyIFNldC1EZXNpZ25lciEnLFxuICAgICAgICAgICAgYFlvdSBhcnJhbmdlZCBhbGwgJHtMRVZFTFMubGVuZ3RofSBjb3p5IHJvb21zIGZyb20gc3VubnkgYWZ0ZXJub29uIHRvIHN0YXJyeSBldmVuaW5nISBGaW5hbCBTY29yZTogXHUyNjA1ICR7dGhpcy5zY29yZX1gLFxuICAgICAgICAgICAgJ1BsYXkgQWdhaW4nXG4gICAgICAgICAgKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnVpLnNob3dNb2RhbCgnUHVyci1mZWN0IScsIGxldmVsLnN1Y2Nlc3NOb3RlLCAnTmV4dCBSb29tIFx1MjE5MicpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY1N0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sIDExNTApO1xuXG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gR0VOVExFIEhJTlRcbiAgICAgIHRoaXMuY2F0Q3VyaW91c1RpbWVyID0gMS40O1xuICAgICAgdGhpcy5hdWRpby5wbGF5SGludCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5TWVvdygpO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoYEhpbnQ6ICR7bWlzc2luZ1swXX1gLCAnaGludCcsIDQyMDApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTW9kYWxOZXh0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy51aS5oaWRlTW9kYWwoKTtcbiAgICBpZiAodGhpcy5sZXZlbEluZGV4ID49IExFVkVMUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm5leHRMZXZlbCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBuZXh0TGV2ZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPCBMRVZFTFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMudWkuaGlkZU1vZGFsKCk7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXggKyAxLCBmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc3luY1N0YXRlU25hcHNob3QoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0VGltZU9mRGF5KHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50YXJnZXRUaW1lT2ZEYXkgPSBUSFJFRS5NYXRoVXRpbHMuY2xhbXAodmFsLCAwLCAxKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVRpbWVCdXR0b24odGhpcy50YXJnZXRUaW1lT2ZEYXkpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVEYXlOaWdodCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VGltZVNoaWZ0KCk7XG4gICAgLy8gQ3ljbGUgU3VubnkgQWZ0ZXJub29uIC0+IEdvbGRlbiBIb3VyIC0+IFN0YXJyeSBFdmVuaW5nXG4gICAgaWYgKHRoaXMudGFyZ2V0VGltZU9mRGF5IDwgMC4zNSkge1xuICAgICAgdGhpcy50YXJnZXRUaW1lT2ZEYXkgPSAwLjU1O1xuICAgIH0gZWxzZSBpZiAodGhpcy50YXJnZXRUaW1lT2ZEYXkgPCAwLjc1KSB7XG4gICAgICB0aGlzLnRhcmdldFRpbWVPZkRheSA9IDEuMDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50YXJnZXRUaW1lT2ZEYXkgPSAwLjA7XG4gICAgfVxuICAgIHRoaXMudWkudXBkYXRlVGltZUJ1dHRvbih0aGlzLnRhcmdldFRpbWVPZkRheSk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0Q2FtZXJhKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5jYW1lcmEucG9zaXRpb24uY29weSh0aGlzLmRlZmF1bHRDYW1Qb3MpO1xuICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LmNvcHkodGhpcy5kZWZhdWx0VGFyZ2V0KTtcbiAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMudWkudXBkYXRlTXV0ZUJ1dHRvbihtdXRlZCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBTbW9vdGggZGF5LXRvLW5pZ2h0IGludGVycG9sYXRpb25cbiAgICB0aGlzLnRpbWVPZkRheSArPSAodGhpcy50YXJnZXRUaW1lT2ZEYXkgLSB0aGlzLnRpbWVPZkRheSkgKiBNYXRoLm1pbigxLCBkdCAqIDIuNCk7XG4gICAgdGhpcy5kaW9yYW1hLnVwZGF0ZUF0bW9zcGhlcmUodGhpcy50aW1lT2ZEYXksIHRoaXMuZWxhcHNlZCwgdGhpcy5sYW1wV29ybGRQb3NpdGlvbnMpO1xuXG4gICAgLy8gQW5pbWF0ZSBsYW1wIHNoYWRlIHdhcm0gZW1pc3NpdmUgZ2xvdyBpbiBldmVuaW5nXG4gICAgY29uc3QgbmlnaHRHbG93ID0gVEhSRUUuTWF0aFV0aWxzLnNtb290aHN0ZXAodGhpcy50aW1lT2ZEYXksIDAuMiwgMC45KTtcbiAgICBmb3IgKGNvbnN0IG1hdCBvZiB0aGlzLmxhbXBTaGFkZU1hdGVyaWFscykge1xuICAgICAgbWF0LmVtaXNzaXZlLnNldCgnI2ZmYmI1YycpO1xuICAgICAgbWF0LmVtaXNzaXZlSW50ZW5zaXR5ID0gVEhSRUUuTWF0aFV0aWxzLmxlcnAoMC4xNSwgMS4zNSwgbmlnaHRHbG93KTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgdHVybnRhYmxlIGRyaWZ0IG9uIHRoZSBUaXRsZSBzY3JlZW5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmVsYXBzZWQgKiAwLjIyO1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KE1hdGguY29zKGEpICogNy44LCA0LjksIE1hdGguc2luKGEpICogNy44KTtcbiAgICAgIHRoaXMuY2FtZXJhLmxvb2tBdCh0aGlzLmRlZmF1bHRUYXJnZXQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwcm9wIGFyYy1zbmFwcGluZyBhbmQgaWRsZSBjaGFybVxuICAgIGZvciAoY29uc3QgZW50aXR5IG9mIHRoaXMucHJvcEVudGl0aWVzLnZhbHVlcygpKSB7XG4gICAgICBpZiAoZW50aXR5LmFuaW1hdGluZykge1xuICAgICAgICBlbnRpdHkuYW5pbVRpbWUgKz0gZHQ7XG4gICAgICAgIGNvbnN0IHUgPSBNYXRoLm1pbigxLCBlbnRpdHkuYW5pbVRpbWUgLyBlbnRpdHkuYW5pbUR1cmF0aW9uKTtcbiAgICAgICAgLy8gU21vb3RoIGVhc2VPdXRDdWJpYyBob3Jpem9udGFsLCBwYXJhYm9saWMgYXJjIHZlcnRpY2FsXG4gICAgICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIHUsIDMpO1xuICAgICAgICBlbnRpdHkuZ3JvdXAucG9zaXRpb24ubGVycFZlY3RvcnMoZW50aXR5LnN0YXJ0UG9zLCBlbnRpdHkuZW5kUG9zLCBlYXNlKTtcbiAgICAgICAgZW50aXR5Lmdyb3VwLnBvc2l0aW9uLnkgKz0gTWF0aC5zaW4odSAqIE1hdGguUEkpICogZW50aXR5LmFyY0hlaWdodDtcblxuICAgICAgICAvLyBTdWJ0bGUgdGFjdGlsZSBzcXVhc2gtYW5kLXN0cmV0Y2ggb24gdGFrZW9mZiAmIGxhbmRpbmdcbiAgICAgICAgY29uc3Qgc3RyZXRjaCA9IDEgKyBNYXRoLnNpbih1ICogTWF0aC5QSSkgKiAwLjE0O1xuICAgICAgICBjb25zdCBzcXVhc2ggPSAxIC8gTWF0aC5zcXJ0KHN0cmV0Y2gpO1xuICAgICAgICBlbnRpdHkubW9kZWwuc2NhbGUuc2V0KFxuICAgICAgICAgIGVudGl0eS5iYXNlU2NhbGUgKiBzcXVhc2gsXG4gICAgICAgICAgZW50aXR5LmJhc2VTY2FsZSAqIHN0cmV0Y2gsXG4gICAgICAgICAgZW50aXR5LmJhc2VTY2FsZSAqIHNxdWFzaFxuICAgICAgICApO1xuXG4gICAgICAgIC8vIEhpZGUgY29udGFjdCBzaGFkb3cgc2xpZ2h0bHkgd2hlbiBhaXJib3JuZVxuICAgICAgICBlbnRpdHkuc2hhZG93LnNjYWxlLnNldFNjYWxhcihNYXRoLm1heCgwLjQ1LCAxIC0gTWF0aC5zaW4odSAqIE1hdGguUEkpICogMC40NSkpO1xuXG4gICAgICAgIGlmICh1ID49IDEpIHtcbiAgICAgICAgICBlbnRpdHkuYW5pbWF0aW5nID0gZmFsc2U7XG4gICAgICAgICAgZW50aXR5Lmdyb3VwLnBvc2l0aW9uLmNvcHkoZW50aXR5LmVuZFBvcyk7XG4gICAgICAgICAgZW50aXR5Lm1vZGVsLnNjYWxlLnNldFNjYWxhcihlbnRpdHkuYmFzZVNjYWxlKTtcbiAgICAgICAgICBlbnRpdHkuc2hhZG93LnNjYWxlLnNldFNjYWxhcigxKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBBcnRpY3VsYXRlZCBDdXJpb3VzIENhdCBpZGxlICYgcmVhY3Rpb24gYW5pbWF0aW9uc1xuICAgICAgaWYgKGVudGl0eS5pZCA9PT0gJ2NhdCcpIHtcbiAgICAgICAgaWYgKGVudGl0eS50YWlsUGl2b3QpIHtcbiAgICAgICAgICBjb25zdCB3YWdTcGVlZCA9IHRoaXMuY2F0Q2VsZWJyYXRlVGltZXIgPiAwID8gMTEuMCA6IDIuODtcbiAgICAgICAgICBlbnRpdHkudGFpbFBpdm90LnJvdGF0aW9uLnogPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiB3YWdTcGVlZCkgKiAwLjI4O1xuICAgICAgICB9XG4gICAgICAgIGlmIChlbnRpdHkuaGVhZFBpdm90KSB7XG4gICAgICAgICAgaWYgKHRoaXMuY2F0Q3VyaW91c1RpbWVyID4gMCkge1xuICAgICAgICAgICAgZW50aXR5LmhlYWRQaXZvdC5yb3RhdGlvbi56ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNy41KSAqIDAuMzQ7XG4gICAgICAgICAgfSBlbHNlIGlmICh0aGlzLmNhdENlbGVicmF0ZVRpbWVyID4gMCkge1xuICAgICAgICAgICAgZW50aXR5LmhlYWRQaXZvdC5yb3RhdGlvbi54ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMTAuMCkgKiAwLjE4O1xuICAgICAgICAgICAgZW50aXR5LmhlYWRQaXZvdC5yb3RhdGlvbi56ID0gMDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZW50aXR5LmhlYWRQaXZvdC5yb3RhdGlvbi56ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS4xKSAqIDAuMTI7XG4gICAgICAgICAgICBlbnRpdHkuaGVhZFBpdm90LnJvdGF0aW9uLnggPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjcpICogMC4wNjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuY2F0Q2VsZWJyYXRlVGltZXIgPiAwICYmICFlbnRpdHkuYW5pbWF0aW5nKSB7XG4gICAgICAgICAgY29uc3QgaG9wID0gTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogOC41KSkgKiAwLjIyO1xuICAgICAgICAgIGVudGl0eS5tb2RlbC5wb3NpdGlvbi55ID0gaG9wO1xuICAgICAgICB9IGVsc2UgaWYgKCFlbnRpdHkuYW5pbWF0aW5nKSB7XG4gICAgICAgICAgZW50aXR5Lm1vZGVsLnBvc2l0aW9uLnkgPSAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2F0Q2VsZWJyYXRlVGltZXIgPiAwKSB0aGlzLmNhdENlbGVicmF0ZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jYXRDZWxlYnJhdGVUaW1lciAtIGR0KTtcbiAgICBpZiAodGhpcy5jYXRDdXJpb3VzVGltZXIgPiAwKSB0aGlzLmNhdEN1cmlvdXNUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY2F0Q3VyaW91c1RpbWVyIC0gZHQpO1xuXG4gICAgLy8gUG9zaXRpb24gZ2xvd2luZyBzZWxlY3Rpb24gcmluZyBiZW5lYXRoIGN1cnJlbnRseSBzZWxlY3RlZCBwcm9wIGluIHBsYXlpbmcgbW9kZVxuICAgIGNvbnN0IGFjdGl2ZVByb3AgPSB0aGlzLnByb3BFbnRpdGllcy5nZXQodGhpcy5zZWxlY3RlZFByb3ApO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIGFjdGl2ZVByb3ApIHtcbiAgICAgIHRoaXMuc2VsZWN0aW9uUmluZy52aXNpYmxlID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2VsZWN0aW9uUmluZy5wb3NpdGlvbi5zZXQoXG4gICAgICAgIGFjdGl2ZVByb3AuZ3JvdXAucG9zaXRpb24ueCxcbiAgICAgICAgYWN0aXZlUHJvcC5ncm91cC5wb3NpdGlvbi55ICsgMC4wMjUsXG4gICAgICAgIGFjdGl2ZVByb3AuZ3JvdXAucG9zaXRpb24uelxuICAgICAgKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMS4wICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNC4yKSAqIDAuMDg7XG4gICAgICB0aGlzLnNlbGVjdGlvblJpbmcuc2NhbGUuc2V0U2NhbGFyKHB1bHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZWxlY3Rpb25SaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmRpb3JhbWEudXBkYXRlUGFydGljbGVzKGR0LCB0aGlzLmVsYXBzZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wKHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgICB0aGlzLnRpbWVyLnVwZGF0ZSh0aW1lKTtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHRoaXMudGltZXIuZ2V0RGVsdGEoKSwgMC4wNSk7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zY2VuZSwgdGhpcy5jYW1lcmEpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU3RhdGVTbmFwc2hvdCgpOiB2b2lkIHtcbiAgICBjb25zdCBwbGFjZW1lbnRzOiBSZWNvcmQ8c3RyaW5nLCB7IHByZXA6IHN0cmluZyB8IG51bGw7IGxhbmRtYXJrOiBzdHJpbmcgfCBudWxsIH0+ID0ge307XG4gICAgZm9yIChjb25zdCBbaWQsIGVudF0gb2YgdGhpcy5wcm9wRW50aXRpZXMuZW50cmllcygpKSB7XG4gICAgICBwbGFjZW1lbnRzW2lkXSA9IHsgcHJlcDogZW50LnByZXAsIGxhbmRtYXJrOiBlbnQubGFuZG1hcmsgfTtcbiAgICB9XG4gICAgY29uc3QgY2F0ID0gdGhpcy5wcm9wRW50aXRpZXMuZ2V0KCdjYXQnKTtcbiAgICBjb25zdCBwID0gY2F0ID8gY2F0Lmdyb3VwLnBvc2l0aW9uIDogeyB4OiAwLCB5OiAwLCB6OiAwIH07XG5cbiAgICBjb25zdCBzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgbGV2ZWxDb3VudDogTEVWRUxTLmxlbmd0aCxcbiAgICAgIHRpbWVPZkRheTogTnVtYmVyKHRoaXMudGltZU9mRGF5LnRvRml4ZWQoMikpLFxuICAgICAgc2VsZWN0ZWRQcm9wOiB0aGlzLnNlbGVjdGVkUHJvcCxcbiAgICAgIHBsYWNlbWVudHMsXG4gICAgICBwbGF5ZXI6IHsgeDogTnVtYmVyKHAueC50b0ZpeGVkKDIpKSwgeTogTnVtYmVyKHAueS50b0ZpeGVkKDIpKSwgejogTnVtYmVyKHAuei50b0ZpeGVkKDIpKSB9LFxuICAgIH07XG5cbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gc25hcDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBsZXZlbEluZGV4OiAwLFxuICAgICAgICBsZXZlbENvdW50OiBMRVZFTFMubGVuZ3RoLFxuICAgICAgICB0aW1lT2ZEYXk6IDAsXG4gICAgICAgIHNlbGVjdGVkUHJvcDogJ2NhdCcsXG4gICAgICAgIHBsYWNlbWVudHM6IHt9LFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCwgejogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oMSAvIDYwKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIHNlbGVjdFByb3A6IChwKSA9PiB0aGlzLnNlbGVjdFByb3AocCksXG4gICAgICBwbGFjZVByb3A6IChwLCBwcmVwLCBsbSkgPT4gdGhpcy5wbGFjZVByb3AocCwgcHJlcCwgbG0pLFxuICAgICAgcnVuQ29tZm9ydFRlc3Q6ICgpID0+IHRoaXMucnVuQ29tZm9ydFRlc3QoKSxcbiAgICAgIG5leHRMZXZlbDogKCkgPT4gdGhpcy5uZXh0TGV2ZWwoKSxcbiAgICAgIHNldFRpbWVPZkRheTogKHYpID0+IHRoaXMuc2V0VGltZU9mRGF5KHYpLFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cbn1cblxubmV3IFBhd3NBbmRQcmVwb3NpdGlvbnNHYW1lKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgQ296eUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjgsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3Bhd3NfcHJlcG9zaXRpb25zX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY296eS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vY2xpY2sud2F2JyxcbiAgICAgIHNuYXA6ICdhc3NldHMvYXVkaW8vc25hcC53YXYnLFxuICAgICAgbWVvdzogJ2Fzc2V0cy9hdWRpby9jYXRfbWVvdy53YXYnLFxuICAgICAgcHVycjogJ2Fzc2V0cy9hdWRpby9jYXRfcHVyci53YXYnLFxuICAgICAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zdWNjZXNzLndhdicsXG4gICAgICBoaW50OiAnYXNzZXRzL2F1ZGlvL2hpbnQud2F2JyxcbiAgICAgIHRpbWU6ICdhc3NldHMvYXVkaW8vdGltZV9zaGlmdC53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wOCB9KTtcbiAgfVxuXG4gIHBsYXlTbmFwKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3NuYXAnLCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcGxheU1lb3coKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnbWVvdycsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5UHVycigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwdXJyJywgeyB2b2x1bWU6IDAuNyB9KTtcbiAgfVxuXG4gIHBsYXlTdWNjZXNzKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3N1Y2Nlc3MnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgfVxuXG4gIHBsYXlIaW50KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2hpbnQnLCB7IHZvbHVtZTogMC42MiB9KTtcbiAgfVxuXG4gIHBsYXlUaW1lU2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgndGltZScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcblxuZXhwb3J0IGludGVyZmFjZSBEaW9yYW1hUmlnIHtcbiAgcm9vdDogVEhSRUUuR3JvdXA7XG4gIHNreU1hdGVyaWFsOiBUSFJFRS5TaGFkZXJNYXRlcmlhbDtcbiAgc3VuTGlnaHQ6IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQ7XG4gIGhlbWlMaWdodDogVEhSRUUuSGVtaXNwaGVyZUxpZ2h0O1xuICBmaWxsTGlnaHQ6IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQ7XG4gIGxhbXBMaWdodEE6IFRIUkVFLlBvaW50TGlnaHQ7XG4gIGxhbXBMaWdodEI6IFRIUkVFLlBvaW50TGlnaHQ7XG4gIHdpbmRvd0dsb3dNYXQ6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsO1xuICBzdW5iZWFtTWF0OiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgZHVzdFBvaW50czogVEhSRUUuUG9pbnRzO1xuICBzcGFya2xlUG9pbnRzOiBUSFJFRS5Qb2ludHM7XG4gIHJpdmVyUnVnOiBUSFJFRS5NZXNoO1xuICB0ZXh0dXJlczogVEhSRUUuVGV4dHVyZVtdO1xuICB1cGRhdGVBdG1vc3BoZXJlKHRpbWVPZkRheTogbnVtYmVyLCBlbGFwc2VkOiBudW1iZXIsIGxhbXBQb3NpdGlvbnM6IFRIUkVFLlZlY3RvcjNbXSk6IHZvaWQ7XG4gIHRyaWdnZXJDZWxlYnJhdGlvbihvcmlnaW46IFRIUkVFLlZlY3RvcjMpOiB2b2lkO1xuICB1cGRhdGVQYXJ0aWNsZXMoZHQ6IG51bWJlciwgZWxhcHNlZDogbnVtYmVyKTogdm9pZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUNvbnRhY3RTaGFkb3dEZWNhbChyYWRpdXMgPSAwLjQyKTogVEhSRUUuTWVzaCB7XG4gIGNvbnN0IGdlbyA9IG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KHJhZGl1cyAqIDIsIHJhZGl1cyAqIDIpO1xuICBnZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICBjb25zdCBtYXQgPSBuZXcgVEhSRUUuU2hhZGVyTWF0ZXJpYWwoe1xuICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgIHBvbHlnb25PZmZzZXQ6IHRydWUsXG4gICAgcG9seWdvbk9mZnNldEZhY3RvcjogLTEsXG4gICAgdW5pZm9ybXM6IHsgdU9wYWNpdHk6IHsgdmFsdWU6IDAuNDIgfSB9LFxuICAgIHZlcnRleFNoYWRlcjogYFxuICAgICAgdmFyeWluZyB2ZWMyIHZVdjtcbiAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgdlV2ID0gdXY7XG4gICAgICAgIGdsX1Bvc2l0aW9uID0gcHJvamVjdGlvbk1hdHJpeCAqIG1vZGVsVmlld01hdHJpeCAqIHZlYzQocG9zaXRpb24sIDEuMCk7XG4gICAgICB9XG4gICAgYCxcbiAgICBmcmFnbWVudFNoYWRlcjogYFxuICAgICAgdW5pZm9ybSBmbG9hdCB1T3BhY2l0eTtcbiAgICAgIHZhcnlpbmcgdmVjMiB2VXY7XG4gICAgICB2b2lkIG1haW4oKSB7XG4gICAgICAgIGZsb2F0IGQgPSBsZW5ndGgodlV2IC0gMC41KSAqIDIuMDtcbiAgICAgICAgZmxvYXQgYWxwaGEgPSAoMS4wIC0gc21vb3Roc3RlcCgwLjE4LCAxLjAsIGQpKSAqIHVPcGFjaXR5O1xuICAgICAgICBnbF9GcmFnQ29sb3IgPSB2ZWM0KDAuMTIsIDAuMDcsIDAuMDUsIGFscGhhKTtcbiAgICAgIH1cbiAgICBgLFxuICB9KTtcbiAgY29uc3QgbWVzaCA9IG5ldyBUSFJFRS5NZXNoKGdlbywgbWF0KTtcbiAgbWVzaC5wb3NpdGlvbi55ID0gMC4wMTU7XG4gIG1lc2gucmVuZGVyT3JkZXIgPSAyO1xuICByZXR1cm4gbWVzaDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkRGlvcmFtYUVudmlyb25tZW50KHNjZW5lOiBUSFJFRS5TY2VuZSk6IERpb3JhbWFSaWcge1xuICBjb25zdCByb290ID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHJvb3QubmFtZSA9ICdEaW9yYW1hUm9vbSc7XG4gIHNjZW5lLmFkZChyb290KTtcblxuICBjb25zdCB0ZXhMb2FkZXIgPSBuZXcgVEhSRUUuVGV4dHVyZUxvYWRlcigpO1xuICBjb25zdCB3b29kVGV4ID0gdGV4TG9hZGVyLmxvYWQoJ2Fzc2V0cy90ZXh0dXJlcy93b29kX2Zsb29yLmpwZycpO1xuICB3b29kVGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgd29vZFRleC53cmFwUyA9IFRIUkVFLlJlcGVhdFdyYXBwaW5nO1xuICB3b29kVGV4LndyYXBUID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gIHdvb2RUZXgucmVwZWF0LnNldCgzLCAzKTtcblxuICBjb25zdCB3YWxsVGV4ID0gdGV4TG9hZGVyLmxvYWQoJ2Fzc2V0cy90ZXh0dXJlcy93YWxscGFwZXIuanBnJyk7XG4gIHdhbGxUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICB3YWxsVGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gIHdhbGxUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgd2FsbFRleC5yZXBlYXQuc2V0KDIuNSwgMS40KTtcblxuICAvLyAtLS0tLS0tLS0tIDEuIEFUTU9TUEhFUklDIERBWS1UTy1OSUdIVCBTS1kgRE9NRSBXSVRIIFRXSU5LTElORyBTVEFSUyAtLS0tLS0tLS0tXG4gIGNvbnN0IHNreU1hdGVyaWFsID0gbmV3IFRIUkVFLlNoYWRlck1hdGVyaWFsKHtcbiAgICBzaWRlOiBUSFJFRS5CYWNrU2lkZSxcbiAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB1bmlmb3Jtczoge1xuICAgICAgdVplbml0aDogeyB2YWx1ZTogbmV3IFRIUkVFLkNvbG9yKCcjNmNhOGU4JykgfSxcbiAgICAgIHVIb3Jpem9uOiB7IHZhbHVlOiBuZXcgVEhSRUUuQ29sb3IoJyNmZGU1YzQnKSB9LFxuICAgICAgdUdyb3VuZDogeyB2YWx1ZTogbmV3IFRIUkVFLkNvbG9yKCcjYzhhODhhJykgfSxcbiAgICAgIHVOaWdodEZhY3RvcjogeyB2YWx1ZTogMC4wIH0sXG4gICAgICB1VGltZTogeyB2YWx1ZTogMC4wIH0sXG4gICAgfSxcbiAgICB2ZXJ0ZXhTaGFkZXI6IGBcbiAgICAgIHZhcnlpbmcgdmVjMyB2RGlyO1xuICAgICAgdm9pZCBtYWluKCkge1xuICAgICAgICB2RGlyID0gbm9ybWFsaXplKHBvc2l0aW9uKTtcbiAgICAgICAgZ2xfUG9zaXRpb24gPSBwcm9qZWN0aW9uTWF0cml4ICogbW9kZWxWaWV3TWF0cml4ICogdmVjNChwb3NpdGlvbiwgMS4wKTtcbiAgICAgIH1cbiAgICBgLFxuICAgIGZyYWdtZW50U2hhZGVyOiBgXG4gICAgICB1bmlmb3JtIHZlYzMgdVplbml0aDtcbiAgICAgIHVuaWZvcm0gdmVjMyB1SG9yaXpvbjtcbiAgICAgIHVuaWZvcm0gdmVjMyB1R3JvdW5kO1xuICAgICAgdW5pZm9ybSBmbG9hdCB1TmlnaHRGYWN0b3I7XG4gICAgICB1bmlmb3JtIGZsb2F0IHVUaW1lO1xuICAgICAgdmFyeWluZyB2ZWMzIHZEaXI7XG5cbiAgICAgIGZsb2F0IGhhc2godmVjMyBwKSB7XG4gICAgICAgIHAgPSBmcmFjdChwICogMC4zMTgzMDk5ICsgMC4xKTtcbiAgICAgICAgcCAqPSAxNy4wO1xuICAgICAgICByZXR1cm4gZnJhY3QocC54ICogcC55ICogcC56ICogKHAueCArIHAueSArIHAueikpO1xuICAgICAgfVxuXG4gICAgICB2b2lkIG1haW4oKSB7XG4gICAgICAgIGZsb2F0IGggPSBjbGFtcCh2RGlyLnksIC0xLjAsIDEuMCk7XG4gICAgICAgIHZlYzMgY29sID0gaCA+PSAwLjBcbiAgICAgICAgICA/IG1peCh1SG9yaXpvbiwgdVplbml0aCwgcG93KG1heChoLCAxZS00KSwgMC41NSkpXG4gICAgICAgICAgOiBtaXgodUhvcml6b24sIHVHcm91bmQsIHBvdyhtYXgoLWgsIDFlLTQpLCAwLjQ1KSk7XG5cbiAgICAgICAgLy8gQ3Jpc3AgdHdpbmtsaW5nIHN0YXJzIGFwcGVhciBhcyB1TmlnaHRGYWN0b3IgcmlzZXNcbiAgICAgICAgaWYgKHVOaWdodEZhY3RvciA+IDAuMTUgJiYgaCA+IC0wLjI1KSB7XG4gICAgICAgICAgdmVjMyBncmlkID0gZmxvb3IodkRpciAqIDY0LjApO1xuICAgICAgICAgIGZsb2F0IHIgPSBoYXNoKGdyaWQpO1xuICAgICAgICAgIGlmIChyID4gMC45NzIpIHtcbiAgICAgICAgICAgIGZsb2F0IHR3aW5rbGUgPSAwLjYgKyAwLjQgKiBzaW4odVRpbWUgKiAoMi40ICsgciAqIDQuNSkgKyByICogNjIuMCk7XG4gICAgICAgICAgICBmbG9hdCBzdGFyQWxwaGEgPSBzbW9vdGhzdGVwKDAuMTUsIDAuNzgsIHVOaWdodEZhY3RvcikgKiB0d2lua2xlO1xuICAgICAgICAgICAgY29sICs9IHZlYzMoMS4wLCAwLjk3LCAwLjg1KSAqIHN0YXJBbHBoYSAqIDEuMTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBnbF9GcmFnQ29sb3IgPSB2ZWM0KGNvbCwgMS4wKTtcbiAgICAgICAgI2luY2x1ZGUgPHRvbmVtYXBwaW5nX2ZyYWdtZW50PlxuICAgICAgICAjaW5jbHVkZSA8Y29sb3JzcGFjZV9mcmFnbWVudD5cbiAgICAgIH1cbiAgICBgLFxuICB9KTtcbiAgY29uc3Qgc2t5RG9tZSA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSg0MiwgMzIsIDI0KSwgc2t5TWF0ZXJpYWwpO1xuICBzY2VuZS5hZGQoc2t5RG9tZSk7XG5cbiAgLy8gLS0tLS0tLS0tLSAyLiBUQUJMRVRPUCBESU9SQU1BIEJBU0VQTEFURSAmIENVVEFXQVkgUk9PTSAtLS0tLS0tLS0tXG4gIGNvbnN0IG9ha0RhcmtNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBjb2xvcjogJyM2YjQ0MjgnLCByb3VnaG5lc3M6IDAuNjIgfSk7XG4gIGNvbnN0IG9ha1RyaW1NYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBjb2xvcjogJyM5YzZiNDAnLCByb3VnaG5lc3M6IDAuNTUgfSk7XG4gIGNvbnN0IGZsb29yTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgbWFwOiB3b29kVGV4LCByb3VnaG5lc3M6IDAuNTIsIG1ldGFsbmVzczogMC4wMiB9KTtcbiAgY29uc3Qgd2FsbE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IG1hcDogd2FsbFRleCwgcm91Z2huZXNzOiAwLjc4IH0pO1xuICBjb25zdCB3YWluc2NvdE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAnI2VmZTNjZicsIHJvdWdobmVzczogMC43MiB9KTtcbiAgY29uc3Qgb3V0ZXJXYWxsTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgY29sb3I6ICcjN2E1MjM2Jywgcm91Z2huZXNzOiAwLjY4IH0pO1xuXG4gIC8vIFRoaWNrIHdvb2RlbiB0YWJsZXRvcCBwbGludGhcbiAgY29uc3QgcGxpbnRoID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDYuMywgMC40MiwgNi4zKSwgb2FrRGFya01hdCk7XG4gIHBsaW50aC5wb3NpdGlvbi5zZXQoMCwgLTAuMjIsIDApO1xuICBwbGludGgucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gIHBsaW50aC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgcm9vdC5hZGQocGxpbnRoKTtcblxuICAvLyBTdWJ0bGUgZGVjb3JhdGl2ZSBicmFzcyByaW0gYXJvdW5kIGJhc2VcbiAgY29uc3QgYnJhc3NNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBjb2xvcjogJyNkOGFiNGEnLCByb3VnaG5lc3M6IDAuMywgbWV0YWxuZXNzOiAwLjgyIH0pO1xuICBjb25zdCBiYXNlVHJpbSA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSg2LjM4LCAwLjA3LCA2LjM4KSwgYnJhc3NNYXQpO1xuICBiYXNlVHJpbS5wb3NpdGlvbi5zZXQoMCwgLTAuMzksIDApO1xuICByb290LmFkZChiYXNlVHJpbSk7XG5cbiAgLy8gUm9vbSBmbG9vciAoeSA9IDApXG4gIGNvbnN0IGZsb29yID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDUuOCwgMC4wNiwgNS44KSwgZmxvb3JNYXQpO1xuICBmbG9vci5wb3NpdGlvbi5zZXQoMCwgLTAuMDMsIDApO1xuICBmbG9vci5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgcm9vdC5hZGQoZmxvb3IpO1xuXG4gIC8vIENvenkgYnJhaWRlZCBjZW50ZXIgcnVnIChkZWNvcmF0aXZlLCBzaXRzIGZsYXQgYXQgeSA9IDAuMDA4KVxuICBjb25zdCBydWdHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgxLjc1LCAxLjc4LCAwLjAyNCwgMzYpO1xuICBjb25zdCBydWdNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBjb2xvcjogJyNkOWI5OTEnLCByb3VnaG5lc3M6IDAuOTIgfSk7XG4gIGNvbnN0IHJ1ZyA9IG5ldyBUSFJFRS5NZXNoKHJ1Z0dlbywgcnVnTWF0KTtcbiAgcnVnLnBvc2l0aW9uLnNldCgwLCAwLjAxMiwgMC4xNSk7XG4gIHJ1Zy5zY2FsZS5zZXQoMS4xNSwgMSwgMC44OCk7XG4gIHJ1Zy5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgcm9vdC5hZGQocnVnKTtcblxuICBjb25zdCBydWdSaW5nID0gbmV3IFRIUkVFLk1lc2goXG4gICAgbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgxLjMyLCAxLjU0LCAzNiksXG4gICAgbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgY29sb3I6ICcjYjg2YzRiJywgcm91Z2huZXNzOiAwLjkyLCBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlIH0pXG4gICk7XG4gIHJ1Z1Jpbmcucm90YXRpb24ueCA9IC1NYXRoLlBJIC8gMjtcbiAgcnVnUmluZy5wb3NpdGlvbi5zZXQoMCwgMC4wMjYsIDAuMTUpO1xuICBydWdSaW5nLnNjYWxlLnNldCgxLjE1LCAwLjg4LCAxKTtcbiAgcnVnUmluZy5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgcm9vdC5hZGQocnVnUmluZyk7XG5cbiAgLy8gU3BlY2lhbCBibHVlIHdvdmVuIFwiY3JlZWtcIiBydW5uZXIgcnVnIChzaG93biBvbmx5IG9uIGxldmVscyB3aXRoIHRoZSB3b29kZW4gYnJpZGdlISlcbiAgY29uc3Qgcml2ZXJSdWcgPSBuZXcgVEhSRUUuTWVzaChcbiAgICBuZXcgVEhSRUUuQm94R2VvbWV0cnkoMS4wNSwgMC4wMjIsIDUuMiksXG4gICAgbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgY29sb3I6ICcjNmJhOGJkJywgcm91Z2huZXNzOiAwLjc4IH0pXG4gICk7XG4gIHJpdmVyUnVnLnBvc2l0aW9uLnNldCgwLCAwLjAxNCwgMC4wKTtcbiAgcml2ZXJSdWcucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gIHJpdmVyUnVnLnZpc2libGUgPSBmYWxzZTtcbiAgcm9vdC5hZGQocml2ZXJSdWcpO1xuXG4gIC8vIEJhY2sgd2FsbCAoeiA9IC0yLjkpIFx1MjAxNCBidWlsdCB3aXRoIGEgcmVhbCBjb3p5IHdpbmRvdyBvcGVuaW5nIGluIHRoZSBjZW50ZXItbGVmdCFcbiAgY29uc3Qgd2FsbEggPSAzLjA1O1xuICBjb25zdCB3YWxsVCA9IDAuMjI7XG4gIGNvbnN0IGJhY2tXYWxsR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgYmFja1dhbGxHcm91cC5wb3NpdGlvbi5zZXQoMCwgMCwgLTIuOSk7XG4gIHJvb3QuYWRkKGJhY2tXYWxsR3JvdXApO1xuXG4gIC8vIExlZnQgcGlsbGFyLCByaWdodCBwaWxsYXIsIGJvdHRvbSBzaWxsLCB0b3AgaGVhZGVyIGFyb3VuZCB3aW5kb3cgYXQgeCA9IFstMS41LCAtMC4xXSwgeSA9IFsxLjA1LCAyLjQ1XVxuICBjb25zdCBiYWNrUGFydHM6IEFycmF5PFtudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXIsIG51bWJlcl0+ID0gW1xuICAgIFstMi4yNSwgd2FsbEggLyAyLCAxLjUsIHdhbGxILCB3YWxsVF0sIC8vIGxlZnRcbiAgICBbMS40NSwgd2FsbEggLyAyLCAzLjEsIHdhbGxILCB3YWxsVF0sICAvLyByaWdodFxuICAgIFstMC44LCAwLjUyNSwgMS40LCAxLjA1LCB3YWxsVF0sICAgICAgIC8vIHVuZGVyIHdpbmRvd1xuICAgIFstMC44LCAyLjc1LCAxLjQsIDAuNiwgd2FsbFRdLCAgICAgICAgIC8vIGFib3ZlIHdpbmRvd1xuICBdO1xuICBmb3IgKGNvbnN0IFtweCwgcHksIHcsIGgsIGRdIG9mIGJhY2tQYXJ0cykge1xuICAgIGNvbnN0IG0gPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkodywgaCwgZCksIFtcbiAgICAgIG91dGVyV2FsbE1hdCwgb3V0ZXJXYWxsTWF0LCBvdXRlcldhbGxNYXQsIG91dGVyV2FsbE1hdCwgd2FsbE1hdCwgb3V0ZXJXYWxsTWF0LFxuICAgIF0pO1xuICAgIG0ucG9zaXRpb24uc2V0KHB4LCBweSwgMCk7XG4gICAgbS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICBtLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIGJhY2tXYWxsR3JvdXAuYWRkKG0pO1xuICB9XG5cbiAgLy8gV2FpbnNjb3RpbmcgJiBiYXNlYm9hcmQgb24gYmFjayB3YWxsXG4gIGNvbnN0IGJhY2tXYWluc2NvdCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSg1LjgyLCAwLjc2LCAwLjA0KSwgd2FpbnNjb3RNYXQpO1xuICBiYWNrV2FpbnNjb3QucG9zaXRpb24uc2V0KDAsIDAuMzgsIDAuMTIpO1xuICBiYWNrV2FpbnNjb3QucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gIGJhY2tXYWxsR3JvdXAuYWRkKGJhY2tXYWluc2NvdCk7XG5cbiAgY29uc3QgYmFja1RvcFRyaW0gPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoNi4wNCwgMC4xLCAwLjI4KSwgb2FrVHJpbU1hdCk7XG4gIGJhY2tUb3BUcmltLnBvc2l0aW9uLnNldCgwLCB3YWxsSCArIDAuMDQsIDApO1xuICBiYWNrV2FsbEdyb3VwLmFkZChiYWNrVG9wVHJpbSk7XG5cbiAgLy8gQ296eSB3aW5kb3cgZnJhbWUsIG11bGxpb25zICYgZ2xvd2luZyBza3kgcGFuZVxuICBjb25zdCB3aW5YID0gLTAuODtcbiAgY29uc3Qgd2luWSA9IDEuNzU7XG4gIGNvbnN0IHdpbkZyYW1lVG9wID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDEuNTIsIDAuMDksIDAuMjgpLCBvYWtUcmltTWF0KTtcbiAgd2luRnJhbWVUb3AucG9zaXRpb24uc2V0KHdpblgsIDIuNDYsIDAuMDIpO1xuICBiYWNrV2FsbEdyb3VwLmFkZCh3aW5GcmFtZVRvcCk7XG4gIGNvbnN0IHdpblNpbGwgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMS41OCwgMC4xLCAwLjM0KSwgb2FrVHJpbU1hdCk7XG4gIHdpblNpbGwucG9zaXRpb24uc2V0KHdpblgsIDEuMDQsIDAuMDUpO1xuICBiYWNrV2FsbEdyb3VwLmFkZCh3aW5TaWxsKTtcbiAgY29uc3Qgd2luTXVsbGlvblYgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMC4wNiwgMS4zOCwgMC4wOCksIG9ha1RyaW1NYXQpO1xuICB3aW5NdWxsaW9uVi5wb3NpdGlvbi5zZXQod2luWCwgd2luWSwgMC4wMyk7XG4gIGJhY2tXYWxsR3JvdXAuYWRkKHdpbk11bGxpb25WKTtcbiAgY29uc3Qgd2luTXVsbGlvbkggPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMS4zOCwgMC4wNiwgMC4wOCksIG9ha1RyaW1NYXQpO1xuICB3aW5NdWxsaW9uSC5wb3NpdGlvbi5zZXQod2luWCwgd2luWSwgMC4wMyk7XG4gIGJhY2tXYWxsR3JvdXAuYWRkKHdpbk11bGxpb25IKTtcblxuICBjb25zdCB3aW5kb3dHbG93TWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICBjb2xvcjogJyNmZmY2ZGUnLFxuICAgIGVtaXNzaXZlOiBuZXcgVEhSRUUuQ29sb3IoJyNmZmU4YjMnKSxcbiAgICBlbWlzc2l2ZUludGVuc2l0eTogMC44NSxcbiAgICByb3VnaG5lc3M6IDAuMixcbiAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICBvcGFjaXR5OiAwLjM4LFxuICB9KTtcbiAgY29uc3Qgd2luUGFuZSA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KDEuMzgsIDEuMzgpLCB3aW5kb3dHbG93TWF0KTtcbiAgd2luUGFuZS5wb3NpdGlvbi5zZXQod2luWCwgd2luWSwgMC4wKTtcbiAgYmFja1dhbGxHcm91cC5hZGQod2luUGFuZSk7XG5cbiAgLy8gU29mdCB2b2x1bWV0cmljLWZlZWwgc3VuYmVhbSBzbGFudCBlbnRlcmluZyBmcm9tIHRoZSB3aW5kb3dcbiAgY29uc3Qgc3VuYmVhbU1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgY29sb3I6ICcjZmZlOWI4JyxcbiAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICBvcGFjaXR5OiAwLjEyLFxuICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gIH0pO1xuICBjb25zdCBzdW5iZWFtID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoMS4zNSwgMy4yKSwgc3VuYmVhbU1hdCk7XG4gIHN1bmJlYW0ucG9zaXRpb24uc2V0KHdpblggKyAwLjU1LCAxLjE1LCAtMS41NSk7XG4gIHN1bmJlYW0ucm90YXRpb24uc2V0KC0wLjYyLCAwLjIyLCAtMC4xOCk7XG4gIHJvb3QuYWRkKHN1bmJlYW0pO1xuXG4gIC8vIExlZnQgd2FsbCAoeCA9IC0yLjkpXG4gIGNvbnN0IGxlZnRXYWxsR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgbGVmdFdhbGxHcm91cC5wb3NpdGlvbi5zZXQoLTIuOSwgMCwgMCk7XG4gIHJvb3QuYWRkKGxlZnRXYWxsR3JvdXApO1xuXG4gIGNvbnN0IGxlZnRXYWxsID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KHdhbGxULCB3YWxsSCwgNi4wMiksIFtcbiAgICB3YWxsTWF0LCBvdXRlcldhbGxNYXQsIG91dGVyV2FsbE1hdCwgb3V0ZXJXYWxsTWF0LCBvdXRlcldhbGxNYXQsIG91dGVyV2FsbE1hdCxcbiAgXSk7XG4gIGxlZnRXYWxsLnBvc2l0aW9uLnNldCgwLCB3YWxsSCAvIDIsIDApO1xuICBsZWZ0V2FsbC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgbGVmdFdhbGwucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gIGxlZnRXYWxsR3JvdXAuYWRkKGxlZnRXYWxsKTtcblxuICBjb25zdCBsZWZ0V2FpbnNjb3QgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMC4wNCwgMC43NiwgNS44MiksIHdhaW5zY290TWF0KTtcbiAgbGVmdFdhaW5zY290LnBvc2l0aW9uLnNldCgwLjEyLCAwLjM4LCAwKTtcbiAgbGVmdFdhaW5zY290LnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICBsZWZ0V2FsbEdyb3VwLmFkZChsZWZ0V2FpbnNjb3QpO1xuXG4gIGNvbnN0IGxlZnRUb3BUcmltID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuMjgsIDAuMSwgNi4wNCksIG9ha1RyaW1NYXQpO1xuICBsZWZ0VG9wVHJpbS5wb3NpdGlvbi5zZXQoMCwgd2FsbEggKyAwLjA0LCAwKTtcbiAgbGVmdFdhbGxHcm91cC5hZGQobGVmdFRvcFRyaW0pO1xuXG4gIC8vIENoYXJtaW5nIGZyYW1lZCBtaW5pYXR1cmUgYXJ0IHBpZWNlIG9uIGxlZnQgd2FsbFxuICBjb25zdCBmcmFtZU91dGVyID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuMDYsIDAuOTIsIDEuMTgpLCBvYWtEYXJrTWF0KTtcbiAgZnJhbWVPdXRlci5wb3NpdGlvbi5zZXQoMC4xMywgMS44NSwgMC4yKTtcbiAgbGVmdFdhbGxHcm91cC5hZGQoZnJhbWVPdXRlcik7XG4gIGNvbnN0IGNhbnZhc0FydCA9IG5ldyBUSFJFRS5NZXNoKFxuICAgIG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjA0LCAwLjc0LCAxLjApLFxuICAgIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAnI2YzZDhhOCcsIHJvdWdobmVzczogMC44NSB9KVxuICApO1xuICBjYW52YXNBcnQucG9zaXRpb24uc2V0KDAuMTUsIDEuODUsIDAuMik7XG4gIGxlZnRXYWxsR3JvdXAuYWRkKGNhbnZhc0FydCk7XG4gIC8vIFN0eWxpemVkIGhpbGwgJiBzdW4gaW5zaWRlIHRoZSBwYWludGluZ1xuICBjb25zdCBhcnRIaWxsID0gbmV3IFRIUkVFLk1lc2goXG4gICAgbmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuMDMsIDAuMjYsIDAuOTIpLFxuICAgIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAnIzZiOTQ2OCcsIHJvdWdobmVzczogMC45IH0pXG4gICk7XG4gIGFydEhpbGwucG9zaXRpb24uc2V0KDAuMTY1LCAxLjYzLCAwLjIpO1xuICBsZWZ0V2FsbEdyb3VwLmFkZChhcnRIaWxsKTtcbiAgY29uc3QgYXJ0U3VuID0gbmV3IFRIUkVFLk1lc2goXG4gICAgbmV3IFRIUkVFLkN5bGluZGVyR2VvbWV0cnkoMC4xMiwgMC4xMiwgMC4wMywgMTYpLFxuICAgIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAnI2U4OTY0MycsIHJvdWdobmVzczogMC43IH0pXG4gICk7XG4gIGFydFN1bi5yb3RhdGlvbi56ID0gTWF0aC5QSSAvIDI7XG4gIGFydFN1bi5wb3NpdGlvbi5zZXQoMC4xNjUsIDEuOTgsIDAuNDIpO1xuICBsZWZ0V2FsbEdyb3VwLmFkZChhcnRTdW4pO1xuXG4gIC8vIC0tLS0tLS0tLS0gMy4gQ09OU1RBTlQtQ09VTlQgTElHSFRJTkcgUklHIChOTyBSVU5USU1FIFJFQ09NUElMRVMpIC0tLS0tLS0tLS1cbiAgY29uc3QgaGVtaUxpZ2h0ID0gbmV3IFRIUkVFLkhlbWlzcGhlcmVMaWdodCgnI2ZmZjRkZScsICcjOGE2ZjVhJywgMS4zNSk7XG4gIHNjZW5lLmFkZChoZW1pTGlnaHQpO1xuXG4gIGNvbnN0IHN1bkxpZ2h0ID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoJyNmZmYwY2YnLCAyLjQpO1xuICBzdW5MaWdodC5wb3NpdGlvbi5zZXQoNi41LCA5LjUsIDUuNSk7XG4gIHN1bkxpZ2h0LmNhc3RTaGFkb3cgPSB0cnVlO1xuICBzdW5MaWdodC5zaGFkb3cubWFwU2l6ZS5zZXQoMTAyNCwgMTAyNCk7XG4gIHN1bkxpZ2h0LnNoYWRvdy5jYW1lcmEubmVhciA9IDE7XG4gIHN1bkxpZ2h0LnNoYWRvdy5jYW1lcmEuZmFyID0gMjY7XG4gIGNvbnN0IGQgPSA1LjU7XG4gIHN1bkxpZ2h0LnNoYWRvdy5jYW1lcmEubGVmdCA9IC1kO1xuICBzdW5MaWdodC5zaGFkb3cuY2FtZXJhLnJpZ2h0ID0gZDtcbiAgc3VuTGlnaHQuc2hhZG93LmNhbWVyYS50b3AgPSBkO1xuICBzdW5MaWdodC5zaGFkb3cuY2FtZXJhLmJvdHRvbSA9IC1kO1xuICBzdW5MaWdodC5zaGFkb3cuYmlhcyA9IC0wLjAwMDU7XG4gIHN1bkxpZ2h0LnNoYWRvdy5ub3JtYWxCaWFzID0gMC4wMjtcbiAgc2NlbmUuYWRkKHN1bkxpZ2h0KTtcblxuICBjb25zdCBmaWxsTGlnaHQgPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgnI2I1ZDRmZicsIDAuNik7XG4gIGZpbGxMaWdodC5wb3NpdGlvbi5zZXQoLTYsIDQuNSwgLTQpO1xuICBzY2VuZS5hZGQoZmlsbExpZ2h0KTtcblxuICAvLyBUd28gcG9vbGVkIHdhcm0gbGFtcCBQb2ludExpZ2h0cyAoYWx3YXlzIHZpc2libGU9dHJ1ZTsgaW50ZW5zaXR5IG1vZHVsYXRlZCBzbW9vdGhseSEpXG4gIGNvbnN0IGxhbXBMaWdodEEgPSBuZXcgVEhSRUUuUG9pbnRMaWdodCgnI2ZmYmE2NicsIDAuMCwgNy41LCAxLjYpO1xuICBsYW1wTGlnaHRBLnBvc2l0aW9uLnNldCgtMC44LCAxLjAsIC0xLjUpO1xuICBzY2VuZS5hZGQobGFtcExpZ2h0QSk7XG5cbiAgY29uc3QgbGFtcExpZ2h0QiA9IG5ldyBUSFJFRS5Qb2ludExpZ2h0KCcjZmZiYTY2JywgMC4wLCA3LjUsIDEuNik7XG4gIGxhbXBMaWdodEIucG9zaXRpb24uc2V0KDAuOCwgMS4wLCAtMS41KTtcbiAgc2NlbmUuYWRkKGxhbXBMaWdodEIpO1xuXG4gIC8vIEtlZXAgZm9nIGFsd2F5cyBhdHRhY2hlZCBzbyBzaGFkZXJzIG5ldmVyIHJlY29tcGlsZVxuICBzY2VuZS5mb2cgPSBuZXcgVEhSRUUuRm9nRXhwMignI2Y1ZTVjYycsIDAuMDEyKTtcblxuICAvLyAtLS0tLS0tLS0tIDQuIEZMT0FUSU5HIENPWlkgRFVTVCBNT1RFUyAmIENFTEVCUkFUSU9OIFNQQVJLTEVTIC0tLS0tLS0tLS1cbiAgY29uc3QgZHVzdENvdW50ID0gNDQ7XG4gIGNvbnN0IGR1c3RQb3NpdGlvbnMgPSBuZXcgRmxvYXQzMkFycmF5KGR1c3RDb3VudCAqIDMpO1xuICBjb25zdCBkdXN0UGhhc2VzID0gbmV3IEZsb2F0MzJBcnJheShkdXN0Q291bnQpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGR1c3RDb3VudDsgaSsrKSB7XG4gICAgZHVzdFBvc2l0aW9uc1tpICogM10gPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA1LjI7XG4gICAgZHVzdFBvc2l0aW9uc1tpICogMyArIDFdID0gMC4zNSArIE1hdGgucmFuZG9tKCkgKiAyLjQ7XG4gICAgZHVzdFBvc2l0aW9uc1tpICogMyArIDJdID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNS4yO1xuICAgIGR1c3RQaGFzZXNbaV0gPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gIH1cbiAgY29uc3QgZHVzdEdlbyA9IG5ldyBUSFJFRS5CdWZmZXJHZW9tZXRyeSgpO1xuICBkdXN0R2VvLnNldEF0dHJpYnV0ZSgncG9zaXRpb24nLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKGR1c3RQb3NpdGlvbnMsIDMpKTtcbiAgY29uc3QgZHVzdE1hdCA9IG5ldyBUSFJFRS5Qb2ludHNNYXRlcmlhbCh7XG4gICAgY29sb3I6ICcjZmZlOWE4JyxcbiAgICBzaXplOiAwLjA3LFxuICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgIG9wYWNpdHk6IDAuNTUsXG4gICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gIH0pO1xuICBjb25zdCBkdXN0UG9pbnRzID0gbmV3IFRIUkVFLlBvaW50cyhkdXN0R2VvLCBkdXN0TWF0KTtcbiAgcm9vdC5hZGQoZHVzdFBvaW50cyk7XG5cbiAgLy8gQ2VsZWJyYXRpb24gc3BhcmtsZSBidXJzdCBwb29sXG4gIGNvbnN0IHNwQ291bnQgPSAzNjtcbiAgY29uc3Qgc3BQb3MgPSBuZXcgRmxvYXQzMkFycmF5KHNwQ291bnQgKiAzKTtcbiAgY29uc3Qgc3BWZWw6IFRIUkVFLlZlY3RvcjNbXSA9IEFycmF5LmZyb20oeyBsZW5ndGg6IHNwQ291bnQgfSwgKCkgPT4gbmV3IFRIUkVFLlZlY3RvcjMoKSk7XG4gIGxldCBzcExpZmUgPSAwO1xuICBjb25zdCBzcEdlbyA9IG5ldyBUSFJFRS5CdWZmZXJHZW9tZXRyeSgpO1xuICBzcEdlby5zZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJywgbmV3IFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZShzcFBvcywgMykpO1xuICBjb25zdCBzcE1hdCA9IG5ldyBUSFJFRS5Qb2ludHNNYXRlcmlhbCh7XG4gICAgY29sb3I6ICcjZmZkNjU5JyxcbiAgICBzaXplOiAwLjE2LFxuICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgIG9wYWNpdHk6IDAuMCxcbiAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgfSk7XG4gIGNvbnN0IHNwYXJrbGVQb2ludHMgPSBuZXcgVEhSRUUuUG9pbnRzKHNwR2VvLCBzcE1hdCk7XG4gIHJvb3QuYWRkKHNwYXJrbGVQb2ludHMpO1xuXG4gIC8vIFJldXNhYmxlIGNvbG9yIHRlbXBzXG4gIGNvbnN0IGNEYXlaZW5pdGggPSBuZXcgVEhSRUUuQ29sb3IoJyM2YmE2ZTYnKTtcbiAgY29uc3QgY0dvbGRaZW5pdGggPSBuZXcgVEhSRUUuQ29sb3IoJyM2YjViOTYnKTtcbiAgY29uc3QgY05pZ2h0WmVuaXRoID0gbmV3IFRIUkVFLkNvbG9yKCcjMTMxOTM2Jyk7XG5cbiAgY29uc3QgY0RheUhvcml6b24gPSBuZXcgVEhSRUUuQ29sb3IoJyNmY2U1YzUnKTtcbiAgY29uc3QgY0dvbGRIb3Jpem9uID0gbmV3IFRIUkVFLkNvbG9yKCcjZjI5YzZiJyk7XG4gIGNvbnN0IGNOaWdodEhvcml6b24gPSBuZXcgVEhSRUUuQ29sb3IoJyMyNzMyNWMnKTtcblxuICBjb25zdCBjRGF5R3JvdW5kID0gbmV3IFRIUkVFLkNvbG9yKCcjY2ZhODgyJyk7XG4gIGNvbnN0IGNOaWdodEdyb3VuZCA9IG5ldyBUSFJFRS5Db2xvcignIzFhMTgyOScpO1xuXG4gIGNvbnN0IGNTdW5EYXkgPSBuZXcgVEhSRUUuQ29sb3IoJyNmZmYxZDAnKTtcbiAgY29uc3QgY1N1bkdvbGQgPSBuZXcgVEhSRUUuQ29sb3IoJyNmZmI0NmInKTtcbiAgY29uc3QgY01vb25OaWdodCA9IG5ldyBUSFJFRS5Db2xvcignIzljYjhmMCcpO1xuXG4gIGNvbnN0IGNIZW1pU2t5RGF5ID0gbmV3IFRIUkVFLkNvbG9yKCcjZmZmNWUwJyk7XG4gIGNvbnN0IGNIZW1pU2t5TmlnaHQgPSBuZXcgVEhSRUUuQ29sb3IoJyM2ODdkYjgnKTtcbiAgY29uc3QgY0hlbWlHbmREYXkgPSBuZXcgVEhSRUUuQ29sb3IoJyM4ZjcwNTgnKTtcbiAgY29uc3QgY0hlbWlHbmROaWdodCA9IG5ldyBUSFJFRS5Db2xvcignIzNiMzI0OCcpO1xuXG4gIGNvbnN0IHRtcENvbG9yID0gbmV3IFRIUkVFLkNvbG9yKCk7XG5cbiAgZnVuY3Rpb24gbGVycDNDb2xvcihvdXQ6IFRIUkVFLkNvbG9yLCBhOiBUSFJFRS5Db2xvciwgYjogVEhSRUUuQ29sb3IsIGM6IFRIUkVFLkNvbG9yLCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodCA8IDAuNSkge1xuICAgICAgb3V0LmxlcnBDb2xvcnMoYSwgYiwgdCAqIDIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBvdXQubGVycENvbG9ycyhiLCBjLCAodCAtIDAuNSkgKiAyKTtcbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiB1cGRhdGVBdG1vc3BoZXJlKHRpbWVPZkRheTogbnVtYmVyLCBlbGFwc2VkOiBudW1iZXIsIGxhbXBQb3NpdGlvbnM6IFRIUkVFLlZlY3RvcjNbXSk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSBUSFJFRS5NYXRoVXRpbHMuY2xhbXAodGltZU9mRGF5LCAwLCAxKTtcblxuICAgIGxlcnAzQ29sb3Ioc2t5TWF0ZXJpYWwudW5pZm9ybXMudVplbml0aC52YWx1ZSwgY0RheVplbml0aCwgY0dvbGRaZW5pdGgsIGNOaWdodFplbml0aCwgdCk7XG4gICAgbGVycDNDb2xvcihza3lNYXRlcmlhbC51bmlmb3Jtcy51SG9yaXpvbi52YWx1ZSwgY0RheUhvcml6b24sIGNHb2xkSG9yaXpvbiwgY05pZ2h0SG9yaXpvbiwgdCk7XG4gICAgc2t5TWF0ZXJpYWwudW5pZm9ybXMudUdyb3VuZC52YWx1ZS5sZXJwQ29sb3JzKGNEYXlHcm91bmQsIGNOaWdodEdyb3VuZCwgdCk7XG4gICAgc2t5TWF0ZXJpYWwudW5pZm9ybXMudU5pZ2h0RmFjdG9yLnZhbHVlID0gdDtcbiAgICBza3lNYXRlcmlhbC51bmlmb3Jtcy51VGltZS52YWx1ZSA9IGVsYXBzZWQ7XG5cbiAgICAvLyBNYXRjaCBmb2cgdG8gaG9yaXpvbiBiYW5kXG4gICAgaWYgKHNjZW5lLmZvZyBpbnN0YW5jZW9mIFRIUkVFLkZvZ0V4cDIpIHtcbiAgICAgIHNjZW5lLmZvZy5jb2xvci5jb3B5KHNreU1hdGVyaWFsLnVuaWZvcm1zLnVIb3Jpem9uLnZhbHVlKTtcbiAgICB9XG5cbiAgICAvLyBTdW4gLT4gR29sZGVuIEhvdXIgLT4gU29mdCBNb29uIGRpcmVjdGlvbmFsIGxpZ2h0XG4gICAgbGVycDNDb2xvcihzdW5MaWdodC5jb2xvciwgY1N1bkRheSwgY1N1bkdvbGQsIGNNb29uTmlnaHQsIHQpO1xuICAgIHN1bkxpZ2h0LmludGVuc2l0eSA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKDIuNDUsIDEuMDUsIHQpO1xuICAgIGNvbnN0IGFuZ2xlID0gVEhSRUUuTWF0aFV0aWxzLmxlcnAoMC43LCAtMC40NSwgdCk7XG4gICAgc3VuTGlnaHQucG9zaXRpb24uc2V0KE1hdGguY29zKGFuZ2xlKSAqIDguNSwgVEhSRUUuTWF0aFV0aWxzLmxlcnAoOS41LCA3LjIsIHQpLCA1LjUpO1xuXG4gICAgLy8gS2VlcCBoZW1pc3BoZXJlIGZpbGwgY29tZm9ydGFibHkgYnJpZ2h0IGV2ZW4gYXQgbmlnaHQgKD49IDAuOTUpIGZvciBjcnlzdGFsIHJlYWRhYmlsaXR5XG4gICAgaGVtaUxpZ2h0LmNvbG9yLmxlcnBDb2xvcnMoY0hlbWlTa3lEYXksIGNIZW1pU2t5TmlnaHQsIHQpO1xuICAgIGhlbWlMaWdodC5ncm91bmRDb2xvci5sZXJwQ29sb3JzKGNIZW1pR25kRGF5LCBjSGVtaUduZE5pZ2h0LCB0KTtcbiAgICBoZW1pTGlnaHQuaW50ZW5zaXR5ID0gVEhSRUUuTWF0aFV0aWxzLmxlcnAoMS4zNSwgMC45OCwgdCk7XG5cbiAgICBmaWxsTGlnaHQuaW50ZW5zaXR5ID0gVEhSRUUuTWF0aFV0aWxzLmxlcnAoMC41NSwgMC40NSwgdCk7XG5cbiAgICAvLyBXYXJtIGNvenkgdGFibGUgbGFtcCBnbG93IHJhbXBzIHVwIGJlYXV0aWZ1bGx5IGZyb20gZ29sZGVuIGhvdXIgdG8gc3RhcnJ5IGV2ZW5pbmdcbiAgICBjb25zdCBsYW1wR2xvdyA9IFRIUkVFLk1hdGhVdGlscy5zbW9vdGhzdGVwKHQsIDAuMjUsIDAuOTIpO1xuICAgIGNvbnN0IGZsaWNrZXIgPSAxLjAgKyBNYXRoLnNpbihlbGFwc2VkICogNC41KSAqIDAuMDM7XG4gICAgY29uc3QgbGFtcEludGVuc2l0eSA9IGxhbXBHbG93ICogMy42ICogZmxpY2tlcjtcblxuICAgIGlmIChsYW1wUG9zaXRpb25zLmxlbmd0aCA+PSAyKSB7XG4gICAgICBsYW1wTGlnaHRBLnBvc2l0aW9uLmNvcHkobGFtcFBvc2l0aW9uc1swXSk7XG4gICAgICBsYW1wTGlnaHRCLnBvc2l0aW9uLmNvcHkobGFtcFBvc2l0aW9uc1sxXSk7XG4gICAgICBsYW1wTGlnaHRBLmludGVuc2l0eSA9IGxhbXBJbnRlbnNpdHk7XG4gICAgICBsYW1wTGlnaHRCLmludGVuc2l0eSA9IGxhbXBJbnRlbnNpdHk7XG4gICAgfSBlbHNlIGlmIChsYW1wUG9zaXRpb25zLmxlbmd0aCA9PT0gMSkge1xuICAgICAgbGFtcExpZ2h0QS5wb3NpdGlvbi5jb3B5KGxhbXBQb3NpdGlvbnNbMF0pO1xuICAgICAgbGFtcExpZ2h0QS5pbnRlbnNpdHkgPSBsYW1wSW50ZW5zaXR5O1xuICAgICAgbGFtcExpZ2h0Qi5pbnRlbnNpdHkgPSAwO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBBbWJpZW50IGNvenkgcm9vbSBjb3JuZXIgbGFtcCB3YXJtdGggZXZlbiB3aGVuIG5vIHR3aW4gbGFtcHMgYXJlIHBsYWNlZFxuICAgICAgbGFtcExpZ2h0QS5wb3NpdGlvbi5zZXQoLTEuNiwgMS41LCAtMS42KTtcbiAgICAgIGxhbXBMaWdodEIucG9zaXRpb24uc2V0KDEuNiwgMS4zLCAwLjgpO1xuICAgICAgbGFtcExpZ2h0QS5pbnRlbnNpdHkgPSBsYW1wR2xvdyAqIDIuNDtcbiAgICAgIGxhbXBMaWdodEIuaW50ZW5zaXR5ID0gbGFtcEdsb3cgKiAxLjQ7XG4gICAgfVxuXG4gICAgLy8gV2luZG93IGdsb3cgJiBzdW5iZWFtIHNoaWZ0IGZyb20gd2FybSBhZnRlcm5vb24gYmVhbSB0byBzb2Z0IG1vb25saWdodFxuICAgIHRtcENvbG9yLmxlcnBDb2xvcnMoY1N1bkRheSwgY01vb25OaWdodCwgdCk7XG4gICAgd2luZG93R2xvd01hdC5lbWlzc2l2ZS5jb3B5KHRtcENvbG9yKTtcbiAgICB3aW5kb3dHbG93TWF0LmVtaXNzaXZlSW50ZW5zaXR5ID0gVEhSRUUuTWF0aFV0aWxzLmxlcnAoMC45NSwgMC40NSwgdCk7XG4gICAgc3VuYmVhbU1hdC5jb2xvci5jb3B5KHRtcENvbG9yKTtcbiAgICBzdW5iZWFtTWF0Lm9wYWNpdHkgPSBUSFJFRS5NYXRoVXRpbHMubGVycCgwLjEzLCAwLjA2LCB0KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHRyaWdnZXJDZWxlYnJhdGlvbihvcmlnaW46IFRIUkVFLlZlY3RvcjMpOiB2b2lkIHtcbiAgICBzcExpZmUgPSAxLjY7XG4gICAgY29uc3QgYXR0ciA9IHNwR2VvLmdldEF0dHJpYnV0ZSgncG9zaXRpb24nKSBhcyBUSFJFRS5CdWZmZXJBdHRyaWJ1dGU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzcENvdW50OyBpKyspIHtcbiAgICAgIGF0dHIuc2V0WFlaKGksIG9yaWdpbi54LCBvcmlnaW4ueSArIDAuNCwgb3JpZ2luLnopO1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDAuOCArIE1hdGgucmFuZG9tKCkgKiAxLjY7XG4gICAgICBzcFZlbFtpXS5zZXQoTWF0aC5jb3MoYSkgKiBzcGQsIDEuNiArIE1hdGgucmFuZG9tKCkgKiAxLjksIE1hdGguc2luKGEpICogc3BkKTtcbiAgICB9XG4gICAgYXR0ci5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgc3BNYXQub3BhY2l0eSA9IDEuMDtcbiAgfVxuXG4gIGZ1bmN0aW9uIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyLCBlbGFwc2VkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkQXR0ciA9IGR1c3RHZW8uZ2V0QXR0cmlidXRlKCdwb3NpdGlvbicpIGFzIFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGR1c3RDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB5ID0gZEF0dHIuZ2V0WShpKSArIE1hdGguc2luKGVsYXBzZWQgKiAwLjggKyBkdXN0UGhhc2VzW2ldKSAqIDAuMDAxODtcbiAgICAgIGNvbnN0IHggPSBkQXR0ci5nZXRYKGkpICsgTWF0aC5jb3MoZWxhcHNlZCAqIDAuNSArIGR1c3RQaGFzZXNbaV0pICogMC4wMDEyO1xuICAgICAgZEF0dHIuc2V0WFkoaSwgeCwgeSk7XG4gICAgfVxuICAgIGRBdHRyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuICAgIGlmIChzcExpZmUgPiAwKSB7XG4gICAgICBzcExpZmUgPSBNYXRoLm1heCgwLCBzcExpZmUgLSBkdCk7XG4gICAgICBjb25zdCBzQXR0ciA9IHNwR2VvLmdldEF0dHJpYnV0ZSgncG9zaXRpb24nKSBhcyBUSFJFRS5CdWZmZXJBdHRyaWJ1dGU7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNwQ291bnQ7IGkrKykge1xuICAgICAgICBzcFZlbFtpXS55IC09IDIuNCAqIGR0O1xuICAgICAgICBzQXR0ci5zZXRYWVooXG4gICAgICAgICAgaSxcbiAgICAgICAgICBzQXR0ci5nZXRYKGkpICsgc3BWZWxbaV0ueCAqIGR0LFxuICAgICAgICAgIE1hdGgubWF4KDAuMDUsIHNBdHRyLmdldFkoaSkgKyBzcFZlbFtpXS55ICogZHQpLFxuICAgICAgICAgIHNBdHRyLmdldFooaSkgKyBzcFZlbFtpXS56ICogZHRcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHNBdHRyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgICAgIHNwTWF0Lm9wYWNpdHkgPSBNYXRoLm1pbigxLCBzcExpZmUgLyAwLjgpO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgcm9vdCxcbiAgICBza3lNYXRlcmlhbCxcbiAgICBzdW5MaWdodCxcbiAgICBoZW1pTGlnaHQsXG4gICAgZmlsbExpZ2h0LFxuICAgIGxhbXBMaWdodEEsXG4gICAgbGFtcExpZ2h0QixcbiAgICB3aW5kb3dHbG93TWF0LFxuICAgIHN1bmJlYW1NYXQsXG4gICAgZHVzdFBvaW50cyxcbiAgICBzcGFya2xlUG9pbnRzLFxuICAgIHJpdmVyUnVnLFxuICAgIHRleHR1cmVzOiBbd29vZFRleCwgd2FsbFRleF0sXG4gICAgdXBkYXRlQXRtb3NwaGVyZSxcbiAgICB0cmlnZ2VyQ2VsZWJyYXRpb24sXG4gICAgdXBkYXRlUGFydGljbGVzLFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHsgTGFuZG1hcmtJZCwgTGV2ZWxDb25maWcsIFByZXBvc2l0aW9uSWQsIFByb3BJZCwgVmVjMyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUFJPUF9MQUJFTFM6IFJlY29yZDxQcm9wSWQsIHN0cmluZz4gPSB7XG4gIGNhdDogJ0N1cmlvdXMgQ2F0JyxcbiAga2V5OiAnR29sZGVuIEtleScsXG4gIHlhcm46ICdZYXJuIEJhbGwnLFxuICB0ZWFjdXA6ICdUZWFjdXAnLFxuICBtdXNpY2JveDogJ011c2ljIEJveCcsXG59O1xuXG5leHBvcnQgY29uc3QgUFJFUF9MQUJFTFM6IFJlY29yZDxQcmVwb3NpdGlvbklkLCBzdHJpbmc+ID0ge1xuICBvbjogJ29uJyxcbiAgdW5kZXI6ICd1bmRlcicsXG4gIGluc2lkZTogJ2luc2lkZScsXG4gIGJldHdlZW46ICdiZXR3ZWVuJyxcbiAgYmVzaWRlOiAnYmVzaWRlJyxcbiAgYmVoaW5kOiAnYmVoaW5kJyxcbiAgaW5fZnJvbnRfb2Y6ICdpbiBmcm9udCBvZicsXG4gIGFjcm9zczogJ2Fjcm9zcycsXG59O1xuXG5leHBvcnQgY29uc3QgTEFORE1BUktfTEFCRUxTOiBSZWNvcmQ8TGFuZG1hcmtJZCwgc3RyaW5nPiA9IHtcbiAgb2FrX3RhYmxlOiAndGhlIG9hayB0YWJsZScsXG4gIHR3aW5fbGFtcHM6ICd0aGUgdHdpbiBsYW1wcycsXG4gIGJvb2tzaGVsZjogJ3RoZSBib29rc2hlbGYnLFxuICBjdXNoaW9uOiAndGhlIGN1c2hpb24nLFxuICB3b29kZW5fYnJpZGdlOiAndGhlIHdvb2RlbiBicmlkZ2UnLFxuICB0cmVhc3VyZV9jaGVzdDogJ3RoZSB0cmVhc3VyZSBjaGVzdCcsXG59O1xuXG4vKipcbiAqIENvbXB1dGUgZXhhY3QgbG9jYWwgYW5jaG9yIG9mZnNldCBmb3IgcGxhY2luZyBhIHByb3AgcmVsYXRpdmUgdG8gYSBsYW5kbWFyay5cbiAqIENvb3JkaW5hdGVzIGFyZSBpbiBsYW5kbWFyayBsb2NhbCBzcGFjZSAod2hlcmUgK1ogaXMgZnJvbnQsIC1aIGlzIGJhY2ssICtYIGlzIHJpZ2h0LCArWSBpcyB1cCkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRMb2NhbEFuY2hvcihsYW5kbWFyazogTGFuZG1hcmtJZCwgcHJlcDogUHJlcG9zaXRpb25JZCk6IHsgcG9zOiBWZWMzOyBhcmNPdmVyQnJpZGdlPzogYm9vbGVhbiB9IHtcbiAgc3dpdGNoIChsYW5kbWFyaykge1xuICAgIGNhc2UgJ29ha190YWJsZSc6XG4gICAgICBzd2l0Y2ggKHByZXApIHtcbiAgICAgICAgY2FzZSAnb24nOiAgICAgICAgICByZXR1cm4geyBwb3M6IHsgeDogMCwgeTogMS4wMiwgejogMCB9IH07XG4gICAgICAgIGNhc2UgJ3VuZGVyJzogICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDAuMCwgejogMC4wMiB9IH07XG4gICAgICAgIGNhc2UgJ2Jlc2lkZSc6ICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDEuMzgsIHk6IDAuMCwgejogMC4wNSB9IH07XG4gICAgICAgIGNhc2UgJ2JlaGluZCc6ICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDAuMCwgejogLTAuOTYgfSB9O1xuICAgICAgICBjYXNlICdpbl9mcm9udF9vZic6IHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjAsIHo6IDAuOTggfSB9O1xuICAgICAgICBjYXNlICdiZXR3ZWVuJzogICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjAsIHo6IDAuMCB9IH07XG4gICAgICAgIGNhc2UgJ2Fjcm9zcyc6ICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDEuMDIsIHo6IDAuMjUgfSB9O1xuICAgICAgICBjYXNlICdpbnNpZGUnOiAgICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjAsIHo6IDAuMCB9IH07XG4gICAgICB9XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ3R3aW5fbGFtcHMnOlxuICAgICAgLy8gVHdpbiBsYW1wcyBzdGFuZCBvbiBhIGNvenkgbG93IGNvbnNvbGUgKGhlaWdodCAwLjM0KSBhdCB4ID0gLTAuNjggYW5kIHggPSArMC42OFxuICAgICAgc3dpdGNoIChwcmVwKSB7XG4gICAgICAgIGNhc2UgJ2JldHdlZW4nOiAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDAuMzQsIHo6IDAuMDIgfSB9O1xuICAgICAgICBjYXNlICdvbic6ICAgICAgICAgIHJldHVybiB7IHBvczogeyB4OiAtMC42OCwgeTogMS4yNCwgejogMCB9IH07XG4gICAgICAgIGNhc2UgJ3VuZGVyJzogICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDAuMCwgejogMC40NSB9IH07XG4gICAgICAgIGNhc2UgJ2Jlc2lkZSc6ICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDEuMjYsIHk6IDAuMCwgejogMC4wOCB9IH07XG4gICAgICAgIGNhc2UgJ2JlaGluZCc6ICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDAuMCwgejogLTAuNjQgfSB9O1xuICAgICAgICBjYXNlICdpbl9mcm9udF9vZic6IHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjAsIHo6IDAuNzIgfSB9O1xuICAgICAgICBjYXNlICdhY3Jvc3MnOiAgICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjM0LCB6OiAwLjAyIH0gfTtcbiAgICAgICAgY2FzZSAnaW5zaWRlJzogICAgICByZXR1cm4geyBwb3M6IHsgeDogMCwgeTogMC4zNCwgejogMC4wMiB9IH07XG4gICAgICB9XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ2Jvb2tzaGVsZic6XG4gICAgICBzd2l0Y2ggKHByZXApIHtcbiAgICAgICAgY2FzZSAnYmVoaW5kJzogICAgICByZXR1cm4geyBwb3M6IHsgeDogMCwgeTogMC4wLCB6OiAtMC42NiB9IH07XG4gICAgICAgIGNhc2UgJ2luX2Zyb250X29mJzogcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDAuMCwgejogMC42OCB9IH07XG4gICAgICAgIGNhc2UgJ2Jlc2lkZSc6ICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDEuMTUsIHk6IDAuMCwgejogMC4wNSB9IH07XG4gICAgICAgIGNhc2UgJ29uJzogICAgICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IC0wLjE4LCB5OiAxLjcxLCB6OiAwLjAyIH0gfTtcbiAgICAgICAgY2FzZSAndW5kZXInOiAgICAgICByZXR1cm4geyBwb3M6IHsgeDogMCwgeTogMC4wLCB6OiAwLjQyIH0gfTtcbiAgICAgICAgY2FzZSAnYmV0d2Vlbic6ICAgICByZXR1cm4geyBwb3M6IHsgeDogMCwgeTogMC42NCwgejogMC4wNCB9IH07XG4gICAgICAgIGNhc2UgJ2luc2lkZSc6ICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAuMDIsIHk6IDAuMTIsIHo6IDAuMDYgfSB9O1xuICAgICAgICBjYXNlICdhY3Jvc3MnOiAgICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjAsIHo6IDAuNjggfSB9O1xuICAgICAgfVxuICAgICAgYnJlYWs7XG5cbiAgICBjYXNlICdjdXNoaW9uJzpcbiAgICAgIHN3aXRjaCAocHJlcCkge1xuICAgICAgICBjYXNlICdvbic6ICAgICAgICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjI0LCB6OiAwIH0gfTtcbiAgICAgICAgY2FzZSAnYmVzaWRlJzogICAgICByZXR1cm4geyBwb3M6IHsgeDogMC44NiwgeTogMC4wLCB6OiAwLjA4IH0gfTtcbiAgICAgICAgY2FzZSAnYmVoaW5kJzogICAgICByZXR1cm4geyBwb3M6IHsgeDogMCwgeTogMC4wLCB6OiAtMC44NCB9IH07XG4gICAgICAgIGNhc2UgJ2luX2Zyb250X29mJzogcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDAuMCwgejogMC44NCB9IH07XG4gICAgICAgIGNhc2UgJ3VuZGVyJzogICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAuMzUsIHk6IDAuMCwgejogMC4zNSB9IH07XG4gICAgICAgIGNhc2UgJ2JldHdlZW4nOiAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDAuMjQsIHo6IDAgfSB9O1xuICAgICAgICBjYXNlICdpbnNpZGUnOiAgICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjI0LCB6OiAwIH0gfTtcbiAgICAgICAgY2FzZSAnYWNyb3NzJzogICAgICByZXR1cm4geyBwb3M6IHsgeDogMC45MiwgeTogMC4wLCB6OiAwIH0gfTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuXG4gICAgY2FzZSAnd29vZGVuX2JyaWRnZSc6XG4gICAgICBzd2l0Y2ggKHByZXApIHtcbiAgICAgICAgY2FzZSAnYWNyb3NzJzogICAgICByZXR1cm4geyBwb3M6IHsgeDogMS4zOCwgeTogMC4wLCB6OiAwLjAgfSwgYXJjT3ZlckJyaWRnZTogdHJ1ZSB9O1xuICAgICAgICBjYXNlICdvbic6ICAgICAgICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjQ0LCB6OiAwLjAgfSB9O1xuICAgICAgICBjYXNlICd1bmRlcic6ICAgICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjAsIHo6IDAuMCB9IH07XG4gICAgICAgIGNhc2UgJ2Jlc2lkZSc6ICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IC0xLjM1LCB5OiAwLjAsIHo6IDAuMCB9IH07XG4gICAgICAgIGNhc2UgJ2JlaGluZCc6ICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDAuMCwgejogLTAuOTIgfSB9O1xuICAgICAgICBjYXNlICdpbl9mcm9udF9vZic6IHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjAsIHo6IDAuOTIgfSB9O1xuICAgICAgICBjYXNlICdiZXR3ZWVuJzogICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjQ0LCB6OiAwLjAgfSB9O1xuICAgICAgICBjYXNlICdpbnNpZGUnOiAgICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjAsIHo6IDAuMCB9IH07XG4gICAgICB9XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ3RyZWFzdXJlX2NoZXN0JzpcbiAgICAgIHN3aXRjaCAocHJlcCkge1xuICAgICAgICBjYXNlICdpbnNpZGUnOiAgICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjA4LCB6OiAwLjAyIH0gfTtcbiAgICAgICAgY2FzZSAnaW5fZnJvbnRfb2YnOiByZXR1cm4geyBwb3M6IHsgeDogMCwgeTogMC4wLCB6OiAwLjcyIH0gfTtcbiAgICAgICAgY2FzZSAnYmVoaW5kJzogICAgICByZXR1cm4geyBwb3M6IHsgeDogMCwgeTogMC4wLCB6OiAtMC43OCB9IH07XG4gICAgICAgIGNhc2UgJ2Jlc2lkZSc6ICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAuODgsIHk6IDAuMCwgejogMC4wNSB9IH07XG4gICAgICAgIGNhc2UgJ29uJzogICAgICAgICAgcmV0dXJuIHsgcG9zOiB7IHg6IDAsIHk6IDAuNTAsIHo6IDAuMjggfSB9O1xuICAgICAgICBjYXNlICd1bmRlcic6ICAgICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjAsIHo6IDAuNTYgfSB9O1xuICAgICAgICBjYXNlICdiZXR3ZWVuJzogICAgIHJldHVybiB7IHBvczogeyB4OiAwLCB5OiAwLjA4LCB6OiAwLjAyIH0gfTtcbiAgICAgICAgY2FzZSAnYWNyb3NzJzogICAgICByZXR1cm4geyBwb3M6IHsgeDogMC45LCB5OiAwLjAsIHo6IDAuMCB9IH07XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgfVxuICByZXR1cm4geyBwb3M6IHsgeDogMCwgeTogMCwgejogMCB9IH07XG59XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ0FmdGVybm9vbiBOYXAnLFxuICAgIHRpbWVPZkRheTogMC4wLFxuICAgIHByb21wdEh0bWw6XG4gICAgICAnUGxhY2UgdGhlIDxzcGFuIGNsYXNzPVwiaGwtcHJvcFwiPkN1cmlvdXMgQ2F0PC9zcGFuPiA8c3BhbiBjbGFzcz1cImhsLXByZXBcIj51bmRlcjwvc3Bhbj4gPHNwYW4gY2xhc3M9XCJobC1sYW5kXCI+dGhlIG9hayB0YWJsZTwvc3Bhbj4uJyxcbiAgICBwcm9wczogWydjYXQnXSxcbiAgICBsYW5kbWFya3M6IFtcbiAgICAgIHsgaWQ6ICdvYWtfdGFibGUnLCBwb3NpdGlvbjogeyB4OiAwLjEsIHk6IDAsIHo6IC0wLjM1IH0gfSxcbiAgICAgIHsgaWQ6ICdjdXNoaW9uJywgcG9zaXRpb246IHsgeDogLTEuNTUsIHk6IDAsIHo6IDEuMTUgfSB9LFxuICAgIF0sXG4gICAgcHJlcG9zaXRpb25zOiBbJ29uJywgJ3VuZGVyJywgJ2Jlc2lkZScsICdiZWhpbmQnXSxcbiAgICBpbml0aWFsUG9zaXRpb25zOiB7XG4gICAgICBjYXQ6IHsgeDogMS41NSwgeTogMCwgejogMS4yNSB9LFxuICAgIH0sXG4gICAgZ29hbHM6IFt7IHByb3BJZDogJ2NhdCcsIHByZXA6ICd1bmRlcicsIGxhbmRtYXJrOiAnb2FrX3RhYmxlJyB9XSxcbiAgICBzdWNjZXNzTm90ZTogJ0Nvenkgc2hhZGUgdW5kZXIgdGhlIG9hayB0YWJsZSBcdTIwMTQgbmFwIHRpbWUgYXBwcm92ZWQhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnSGlkZGVuIFRyZWFzdXJlJyxcbiAgICB0aW1lT2ZEYXk6IDAuMjIsXG4gICAgcHJvbXB0SHRtbDpcbiAgICAgICdIaWRlIHRoZSA8c3BhbiBjbGFzcz1cImhsLXByb3BcIj5Hb2xkZW4gS2V5PC9zcGFuPiA8c3BhbiBjbGFzcz1cImhsLXByZXBcIj5iZXR3ZWVuPC9zcGFuPiA8c3BhbiBjbGFzcz1cImhsLWxhbmRcIj50aGUgdHdpbiBsYW1wczwvc3Bhbj4uJyxcbiAgICBwcm9wczogWydrZXknLCAnY2F0J10sXG4gICAgbGFuZG1hcmtzOiBbXG4gICAgICB7IGlkOiAndHdpbl9sYW1wcycsIHBvc2l0aW9uOiB7IHg6IC0wLjEsIHk6IDAsIHo6IC0xLjU1IH0gfSxcbiAgICAgIHsgaWQ6ICdvYWtfdGFibGUnLCBwb3NpdGlvbjogeyB4OiAwLjQ1LCB5OiAwLCB6OiAwLjc1IH0gfSxcbiAgICBdLFxuICAgIHByZXBvc2l0aW9uczogWydiZXR3ZWVuJywgJ29uJywgJ3VuZGVyJywgJ2Jlc2lkZSddLFxuICAgIGluaXRpYWxQb3NpdGlvbnM6IHtcbiAgICAgIGtleTogeyB4OiAtMS42NSwgeTogMCwgejogMS4zNSB9LFxuICAgICAgY2F0OiB7IHg6IC0xLjMsIHk6IDAsIHo6IDAuMTUgfSxcbiAgICB9LFxuICAgIGdvYWxzOiBbeyBwcm9wSWQ6ICdrZXknLCBwcmVwOiAnYmV0d2VlbicsIGxhbmRtYXJrOiAndHdpbl9sYW1wcycgfV0sXG4gICAgc3VjY2Vzc05vdGU6ICdUdWNrZWQgc2FmZWx5IHJpZ2h0IGJldHdlZW4gdGhlIHdhcm0gdHdpbiBsYW1wcyEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdBY3Jvc3MgdGhlIENyZWVrJyxcbiAgICB0aW1lT2ZEYXk6IDAuNDgsXG4gICAgcHJvbXB0SHRtbDpcbiAgICAgICdNb3ZlIHRoZSA8c3BhbiBjbGFzcz1cImhsLXByb3BcIj5ZYXJuIEJhbGw8L3NwYW4+IDxzcGFuIGNsYXNzPVwiaGwtcHJlcFwiPmFjcm9zczwvc3Bhbj4gPHNwYW4gY2xhc3M9XCJobC1sYW5kXCI+dGhlIHdvb2RlbiBicmlkZ2U8L3NwYW4+LicsXG4gICAgcHJvcHM6IFsneWFybicsICdjYXQnXSxcbiAgICBsYW5kbWFya3M6IFtcbiAgICAgIHsgaWQ6ICd3b29kZW5fYnJpZGdlJywgcG9zaXRpb246IHsgeDogMC4wLCB5OiAwLCB6OiAwLjEgfSB9LFxuICAgICAgeyBpZDogJ2N1c2hpb24nLCBwb3NpdGlvbjogeyB4OiAtMS41NSwgeTogMCwgejogLTEuNDUgfSB9LFxuICAgIF0sXG4gICAgcHJlcG9zaXRpb25zOiBbJ2Fjcm9zcycsICdvbicsICd1bmRlcicsICdiZXNpZGUnXSxcbiAgICBpbml0aWFsUG9zaXRpb25zOiB7XG4gICAgICB5YXJuOiB7IHg6IC0xLjQ1LCB5OiAwLCB6OiAwLjE1IH0sXG4gICAgICBjYXQ6IHsgeDogLTEuNTUsIHk6IDAuMjQsIHo6IC0xLjQ1IH0sXG4gICAgfSxcbiAgICBnb2FsczogW3sgcHJvcElkOiAneWFybicsIHByZXA6ICdhY3Jvc3MnLCBsYW5kbWFyazogJ3dvb2Rlbl9icmlkZ2UnIH1dLFxuICAgIHN1Y2Nlc3NOb3RlOiAnUm9sbGVkIGNsZWFubHkgYWNyb3NzIHRoZSB3b29kZW4gYnJpZGdlIHRvIHRoZSBmYXIgYmFuayEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdHb2xkZW4gSG91ciBUZWEnLFxuICAgIHRpbWVPZkRheTogMC42OCxcbiAgICBwcm9tcHRIdG1sOlxuICAgICAgJ1NldCB0aGUgPHNwYW4gY2xhc3M9XCJobC1wcm9wXCI+VGVhY3VwPC9zcGFuPiA8c3BhbiBjbGFzcz1cImhsLXByZXBcIj5iZXNpZGU8L3NwYW4+IDxzcGFuIGNsYXNzPVwiaGwtbGFuZFwiPnRoZSBjdXNoaW9uPC9zcGFuPiwgYW5kIHBsYWNlIHRoZSA8c3BhbiBjbGFzcz1cImhsLXByb3BcIj5DdXJpb3VzIENhdDwvc3Bhbj4gPHNwYW4gY2xhc3M9XCJobC1wcmVwXCI+b248L3NwYW4+IDxzcGFuIGNsYXNzPVwiaGwtbGFuZFwiPnRoZSBvYWsgdGFibGU8L3NwYW4+LicsXG4gICAgcHJvcHM6IFsndGVhY3VwJywgJ2NhdCddLFxuICAgIGxhbmRtYXJrczogW1xuICAgICAgeyBpZDogJ2N1c2hpb24nLCBwb3NpdGlvbjogeyB4OiAtMS4yNSwgeTogMCwgejogMS4wNSB9IH0sXG4gICAgICB7IGlkOiAnb2FrX3RhYmxlJywgcG9zaXRpb246IHsgeDogMC41NSwgeTogMCwgejogLTAuOTUgfSB9LFxuICAgIF0sXG4gICAgcHJlcG9zaXRpb25zOiBbJ2Jlc2lkZScsICdvbicsICd1bmRlcicsICdpbl9mcm9udF9vZiddLFxuICAgIGluaXRpYWxQb3NpdGlvbnM6IHtcbiAgICAgIHRlYWN1cDogeyB4OiAxLjY1LCB5OiAwLCB6OiAxLjQ1IH0sXG4gICAgICBjYXQ6IHsgeDogLTEuNjUsIHk6IDAsIHo6IC0xLjEgfSxcbiAgICB9LFxuICAgIGdvYWxzOiBbXG4gICAgICB7IHByb3BJZDogJ3RlYWN1cCcsIHByZXA6ICdiZXNpZGUnLCBsYW5kbWFyazogJ2N1c2hpb24nIH0sXG4gICAgICB7IHByb3BJZDogJ2NhdCcsIHByZXA6ICdvbicsIGxhbmRtYXJrOiAnb2FrX3RhYmxlJyB9LFxuICAgIF0sXG4gICAgc3VjY2Vzc05vdGU6ICdXYXJtIHRlYSBiZXNpZGUgdGhlIGN1c2hpb24gYW5kIGEgcHJvdWQgcGVyY2ggb24gdGhlIHRhYmxlIScsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICB0aXRsZTogJ1NlY3JldCBTdGFzaCcsXG4gICAgdGltZU9mRGF5OiAwLjg2LFxuICAgIHByb21wdEh0bWw6XG4gICAgICAnVHVjayB0aGUgPHNwYW4gY2xhc3M9XCJobC1wcm9wXCI+R29sZGVuIEtleTwvc3Bhbj4gPHNwYW4gY2xhc3M9XCJobC1wcmVwXCI+aW5zaWRlPC9zcGFuPiA8c3BhbiBjbGFzcz1cImhsLWxhbmRcIj50aGUgdHJlYXN1cmUgY2hlc3Q8L3NwYW4+LCBhbmQgaGlkZSB0aGUgPHNwYW4gY2xhc3M9XCJobC1wcm9wXCI+Q3VyaW91cyBDYXQ8L3NwYW4+IDxzcGFuIGNsYXNzPVwiaGwtcHJlcFwiPmJlaGluZDwvc3Bhbj4gPHNwYW4gY2xhc3M9XCJobC1sYW5kXCI+dGhlIGJvb2tzaGVsZjwvc3Bhbj4uJyxcbiAgICBwcm9wczogWydrZXknLCAnY2F0J10sXG4gICAgbGFuZG1hcmtzOiBbXG4gICAgICB7IGlkOiAndHJlYXN1cmVfY2hlc3QnLCBwb3NpdGlvbjogeyB4OiAtMS4xNSwgeTogMCwgejogMC44NSB9LCByb3RhdGlvblk6IDAuMzUgfSxcbiAgICAgIHsgaWQ6ICdib29rc2hlbGYnLCBwb3NpdGlvbjogeyB4OiAwLjc1LCB5OiAwLCB6OiAtMS4yNSB9IH0sXG4gICAgXSxcbiAgICBwcmVwb3NpdGlvbnM6IFsnaW5zaWRlJywgJ2JlaGluZCcsICdpbl9mcm9udF9vZicsICdvbicsICdiZXNpZGUnXSxcbiAgICBpbml0aWFsUG9zaXRpb25zOiB7XG4gICAgICBrZXk6IHsgeDogMS40NSwgeTogMCwgejogMS4zNSB9LFxuICAgICAgY2F0OiB7IHg6IC0wLjEsIHk6IDAsIHo6IDEuNDUgfSxcbiAgICB9LFxuICAgIGdvYWxzOiBbXG4gICAgICB7IHByb3BJZDogJ2tleScsIHByZXA6ICdpbnNpZGUnLCBsYW5kbWFyazogJ3RyZWFzdXJlX2NoZXN0JyB9LFxuICAgICAgeyBwcm9wSWQ6ICdjYXQnLCBwcmVwOiAnYmVoaW5kJywgbGFuZG1hcms6ICdib29rc2hlbGYnIH0sXG4gICAgXSxcbiAgICBzdWNjZXNzTm90ZTogJ1JvdGF0ZSBhcm91bmQgdG8gcGVlayBcdTIwMTQga2V5IGxvY2tlZCBpbnNpZGUgYW5kIGNhdCBzdGVhbHRoaWx5IGJlaGluZCEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgdGl0bGU6ICdTdGFycnkgTHVsbGFieScsXG4gICAgdGltZU9mRGF5OiAxLjAsXG4gICAgcHJvbXB0SHRtbDpcbiAgICAgICdQbGFjZSB0aGUgPHNwYW4gY2xhc3M9XCJobC1wcm9wXCI+TXVzaWMgQm94PC9zcGFuPiA8c3BhbiBjbGFzcz1cImhsLXByZXBcIj5iZXR3ZWVuPC9zcGFuPiA8c3BhbiBjbGFzcz1cImhsLWxhbmRcIj50aGUgdHdpbiBsYW1wczwvc3Bhbj4sIHRoZSA8c3BhbiBjbGFzcz1cImhsLXByb3BcIj5ZYXJuIEJhbGw8L3NwYW4+IDxzcGFuIGNsYXNzPVwiaGwtcHJlcFwiPmluIGZyb250IG9mPC9zcGFuPiA8c3BhbiBjbGFzcz1cImhsLWxhbmRcIj50aGUgdHJlYXN1cmUgY2hlc3Q8L3NwYW4+LCBhbmQgdGhlIDxzcGFuIGNsYXNzPVwiaGwtcHJvcFwiPkN1cmlvdXMgQ2F0PC9zcGFuPiA8c3BhbiBjbGFzcz1cImhsLXByZXBcIj5vbjwvc3Bhbj4gPHNwYW4gY2xhc3M9XCJobC1sYW5kXCI+dGhlIGN1c2hpb248L3NwYW4+LicsXG4gICAgcHJvcHM6IFsnbXVzaWNib3gnLCAneWFybicsICdjYXQnXSxcbiAgICBsYW5kbWFya3M6IFtcbiAgICAgIHsgaWQ6ICd0d2luX2xhbXBzJywgcG9zaXRpb246IHsgeDogLTAuMjUsIHk6IDAsIHo6IC0xLjYgfSB9LFxuICAgICAgeyBpZDogJ3RyZWFzdXJlX2NoZXN0JywgcG9zaXRpb246IHsgeDogMS4zNSwgeTogMCwgejogMC4yNSB9LCByb3RhdGlvblk6IC0wLjM1IH0sXG4gICAgICB7IGlkOiAnY3VzaGlvbicsIHBvc2l0aW9uOiB7IHg6IC0xLjI1LCB5OiAwLCB6OiAxLjA1IH0gfSxcbiAgICBdLFxuICAgIHByZXBvc2l0aW9uczogWydiZXR3ZWVuJywgJ2luX2Zyb250X29mJywgJ29uJywgJ2luc2lkZScsICdiZWhpbmQnXSxcbiAgICBpbml0aWFsUG9zaXRpb25zOiB7XG4gICAgICBtdXNpY2JveDogeyB4OiAwLjIsIHk6IDAsIHo6IDEuMjUgfSxcbiAgICAgIHlhcm46IHsgeDogLTEuNjUsIHk6IDAsIHo6IC0wLjIgfSxcbiAgICAgIGNhdDogeyB4OiAwLjA1LCB5OiAwLCB6OiAwLjU1IH0sXG4gICAgfSxcbiAgICBnb2FsczogW1xuICAgICAgeyBwcm9wSWQ6ICdtdXNpY2JveCcsIHByZXA6ICdiZXR3ZWVuJywgbGFuZG1hcms6ICd0d2luX2xhbXBzJyB9LFxuICAgICAgeyBwcm9wSWQ6ICd5YXJuJywgcHJlcDogJ2luX2Zyb250X29mJywgbGFuZG1hcms6ICd0cmVhc3VyZV9jaGVzdCcgfSxcbiAgICAgIHsgcHJvcElkOiAnY2F0JywgcHJlcDogJ29uJywgbGFuZG1hcms6ICdjdXNoaW9uJyB9LFxuICAgIF0sXG4gICAgc3VjY2Vzc05vdGU6ICdUaGUgc3RhcnJ5IGV2ZW5pbmcgZGlvcmFtYSBpcyBjb21wbGV0ZSBcdTIwMTQgc3dlZXQgZHJlYW1zLCBsaXR0bGUgY2F0IScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcblxuZXhwb3J0IGludGVyZmFjZSBXYXJtdXBPcHRpb25zIHtcbiAgcmVuZGVyZXI6IFRIUkVFLldlYkdMUmVuZGVyZXI7XG4gIHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgY2FtZXJhOiBUSFJFRS5DYW1lcmE7XG4gIGRlZmVycmVkT2JqZWN0cz86IFRIUkVFLk9iamVjdDNEW107XG4gIHRleHR1cmVzPzogVEhSRUUuVGV4dHVyZVtdO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gd2FybXVwU2hhZGVycyh7XG4gIHJlbmRlcmVyLFxuICBzY2VuZSxcbiAgY2FtZXJhLFxuICBkZWZlcnJlZE9iamVjdHMgPSBbXSxcbiAgdGV4dHVyZXMgPSBbXSxcbn06IFdhcm11cE9wdGlvbnMpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2F2ZWRTdGF0ZTogQXJyYXk8e1xuICAgIG9iajogVEhSRUUuT2JqZWN0M0Q7XG4gICAgdmlzaWJsZTogYm9vbGVhbjtcbiAgICBmcnVzdHVtQ3VsbGVkOiBib29sZWFuO1xuICB9PiA9IFtdO1xuXG4gIGNvbnN0IGxpdmVWaXNpYmxlTGlnaHRzID0gbmV3IFNldDxUSFJFRS5MaWdodD4oKTtcbiAgc2NlbmUudHJhdmVyc2VWaXNpYmxlKChvYmopID0+IHtcbiAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTGlnaHQpIGxpdmVWaXNpYmxlTGlnaHRzLmFkZChvYmopO1xuICB9KTtcblxuICBjb25zdCBzdGFnaW5nR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgc3RhZ2luZ0dyb3VwLm5hbWUgPSAnX1NoYWRlcldhcm11cFN0YWdpbmcnO1xuICBmb3IgKGNvbnN0IG9iaiBvZiBkZWZlcnJlZE9iamVjdHMpIHtcbiAgICBpZiAoIW9iai5wYXJlbnQpIHN0YWdpbmdHcm91cC5hZGQob2JqKTtcbiAgfVxuICBpZiAoc3RhZ2luZ0dyb3VwLmNoaWxkcmVuLmxlbmd0aCA+IDApIHNjZW5lLmFkZChzdGFnaW5nR3JvdXApO1xuXG4gIHRyeSB7XG4gICAgc2NlbmUudHJhdmVyc2UoKG9iaikgPT4ge1xuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkxpZ2h0KSB7XG4gICAgICAgIGlmIChvYmoudmlzaWJsZSAmJiAhbGl2ZVZpc2libGVMaWdodHMuaGFzKG9iaikpIHtcbiAgICAgICAgICBzYXZlZFN0YXRlLnB1c2goe1xuICAgICAgICAgICAgb2JqLFxuICAgICAgICAgICAgdmlzaWJsZTogb2JqLnZpc2libGUsXG4gICAgICAgICAgICBmcnVzdHVtQ3VsbGVkOiBvYmouZnJ1c3R1bUN1bGxlZCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBvYmoudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5DYW1lcmEpIHJldHVybjtcbiAgICAgIGlmICghb2JqLnZpc2libGUgfHwgb2JqLmZydXN0dW1DdWxsZWQpIHtcbiAgICAgICAgc2F2ZWRTdGF0ZS5wdXNoKHtcbiAgICAgICAgICBvYmosXG4gICAgICAgICAgdmlzaWJsZTogb2JqLnZpc2libGUsXG4gICAgICAgICAgZnJ1c3R1bUN1bGxlZDogb2JqLmZydXN0dW1DdWxsZWQsXG4gICAgICAgIH0pO1xuICAgICAgICBvYmoudmlzaWJsZSA9IHRydWU7XG4gICAgICAgIG9iai5mcnVzdHVtQ3VsbGVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IHRleCBvZiB0ZXh0dXJlcykgcmVuZGVyZXIuaW5pdFRleHR1cmUodGV4KTtcblxuICAgIGF3YWl0IHJlbmRlcmVyLmNvbXBpbGVBc3luYyhzY2VuZSwgY2FtZXJhKTtcbiAgICByZW5kZXJlci5yZW5kZXIoc2NlbmUsIGNhbWVyYSk7XG5cbiAgICBhd2FpdCBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHJlc29sdmUoKSkpO1xuICB9IGZpbmFsbHkge1xuICAgIGZvciAoY29uc3QgZW50cnkgb2Ygc2F2ZWRTdGF0ZSkge1xuICAgICAgZW50cnkub2JqLnZpc2libGUgPSBlbnRyeS52aXNpYmxlO1xuICAgICAgZW50cnkub2JqLmZydXN0dW1DdWxsZWQgPSBlbnRyeS5mcnVzdHVtQ3VsbGVkO1xuICAgIH1cbiAgICBpZiAoc3RhZ2luZ0dyb3VwLnBhcmVudCkge1xuICAgICAgZm9yIChjb25zdCBjaGlsZCBvZiBbLi4uc3RhZ2luZ0dyb3VwLmNoaWxkcmVuXSkgc3RhZ2luZ0dyb3VwLnJlbW92ZShjaGlsZCk7XG4gICAgICBzY2VuZS5yZW1vdmUoc3RhZ2luZ0dyb3VwKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMQU5ETUFSS19MQUJFTFMsIFBSRVBfTEFCRUxTLCBQUk9QX0xBQkVMUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB0eXBlIHsgTGFuZG1hcmtJZCwgTGV2ZWxDb25maWcsIFByZXBvc2l0aW9uSWQsIFByb3BJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RQcm9wOiAocHJvcElkOiBQcm9wSWQpID0+IHZvaWQ7XG4gIG9uU2VsZWN0UHJlcDogKHByZXA6IFByZXBvc2l0aW9uSWQpID0+IHZvaWQ7XG4gIG9uU2VsZWN0TGFuZG1hcms6IChsYW5kbWFyazogTGFuZG1hcmtJZCkgPT4gdm9pZDtcbiAgb25Db21mb3J0VGVzdDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVUaW1lOiAoKSA9PiB2b2lkO1xuICBvblJlc2V0Q2FtZXJhOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uTW9kYWxOZXh0OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgRGlvcmFtYVVJIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9scy1oaW50JykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgbGV2ZWxQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1waWxsJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGxldmVsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsLXRpdGxlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHNjb3JlUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUtcGlsbCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBnb2FsUHJvbXB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1nb2FsLXByb21wdCcpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuVGltZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGltZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc2V0Q2FtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldC1jYW0nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGVzdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNhbWVyYVRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYW1lcmEtdGlwJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzZW50ZW5jZVByZXZpZXcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VudGVuY2UtcHJldmlldycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHByb3BDaGlwcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9wLWNoaXBzJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvcERpdmlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJvcC1kaXZpZGVyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgcHJlcENoaXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXAtY2hpcHMnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBsYW5kQ2hpcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGFuZC1jaGlwcycpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stdG9hc3QnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIG1vZGFsT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10aXRsZScpIGFzIEhUTUxIZWFkaW5nRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGV4dCcpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50O1xuICBwcml2YXRlIGJ0bk1vZGFsTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbW9kYWwtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY2FsbGJhY2tzOiBVSUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICAvLyBEZXZpY2UtYXdhcmUgY29udHJvbCBjb3B5IGZvciB0b3VjaCB2cyBkZXNrdG9wXG4gICAgaWYgKHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpIHtcbiAgICAgIHRoaXMudGl0bGVIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgdG8gcm90YXRlIHRoZSByb29tIFx1MjAyMiBQaW5jaCB0byB6b29tIFx1MjAyMiBUYXAgcGhyYXNlcyB0byBwbGFjZSc7XG4gICAgICB0aGlzLmNhbWVyYVRpcC50ZXh0Q29udGVudCA9ICdEcmFnIHJvb20gdG8gcm90YXRlIFx1MjAyMiBQaW5jaCB0byB6b29tIFx1MjAyMiBUYXAgY2hpcHMgdG8gc25hcCBwcm9wcyc7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJ0blN0YXJ0LmRhdGFzZXQuZ2F0ZSA9PT0gJ2xvYWRpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5UZXN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Db21mb3J0VGVzdCgpKTtcbiAgICB0aGlzLmJ0blRpbWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZVRpbWUoKSk7XG4gICAgdGhpcy5idG5SZXNldENhbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUmVzZXRDYW1lcmEoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuYnRuTW9kYWxOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Nb2RhbE5leHQoKSk7XG4gIH1cblxuICBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRhdGFzZXQuZ2F0ZSA9ICdyZWFkeSc7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBBcnJhbmdpbmcnO1xuICB9XG5cbiAgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcmVuZGVyTGV2ZWwoXG4gICAgbGV2ZWw6IExldmVsQ29uZmlnLFxuICAgIGxldmVsSW5kZXg6IG51bWJlcixcbiAgICB0b3RhbExldmVsczogbnVtYmVyLFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgc2VsZWN0ZWRQcm9wOiBQcm9wSWQsXG4gICAgc2VsZWN0ZWRQcmVwOiBQcmVwb3NpdGlvbklkIHwgbnVsbCxcbiAgICBzZWxlY3RlZExhbmRtYXJrOiBMYW5kbWFya0lkIHwgbnVsbFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsUGlsbC50ZXh0Q29udGVudCA9IGBSb29tICR7bGV2ZWxJbmRleCArIDF9IC8gJHt0b3RhbExldmVsc31gO1xuICAgIHRoaXMubGV2ZWxUaXRsZS50ZXh0Q29udGVudCA9IGxldmVsLnRpdGxlO1xuICAgIHRoaXMuc2NvcmVQaWxsLnRleHRDb250ZW50ID0gYFx1MjYwNSAke3Njb3JlfWA7XG4gICAgdGhpcy5nb2FsUHJvbXB0LmlubmVySFRNTCA9IGxldmVsLnByb21wdEh0bWw7XG5cbiAgICAvLyBQcm9wIGNoaXBzXG4gICAgdGhpcy5wcm9wQ2hpcHMuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKGxldmVsLnByb3BzLmxlbmd0aCA+IDEpIHtcbiAgICAgIHRoaXMucHJvcENoaXBzLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgICB0aGlzLnByb3BEaXZpZGVyLnN0eWxlLmRpc3BsYXkgPSAnJztcbiAgICAgIGNvbnN0IGxibCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGxibC5jbGFzc05hbWUgPSAnY2hpcC1sYWJlbCc7XG4gICAgICBsYmwudGV4dENvbnRlbnQgPSAnUHJvcDonO1xuICAgICAgdGhpcy5wcm9wQ2hpcHMuYXBwZW5kQ2hpbGQobGJsKTtcblxuICAgICAgZm9yIChjb25zdCBwIG9mIGxldmVsLnByb3BzKSB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gYGNoaXAtYnRuIHByb3AtY2hpcCR7cCA9PT0gc2VsZWN0ZWRQcm9wID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gUFJPUF9MQUJFTFNbcF07XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0UHJvcChwKSk7XG4gICAgICAgIHRoaXMucHJvcENoaXBzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHJvcENoaXBzLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICB0aGlzLnByb3BEaXZpZGVyLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgfVxuXG4gICAgLy8gUHJlcG9zaXRpb24gY2hpcHNcbiAgICB0aGlzLnByZXBDaGlwcy5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBwcmVwTGJsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHByZXBMYmwuY2xhc3NOYW1lID0gJ2NoaXAtbGFiZWwnO1xuICAgIHByZXBMYmwudGV4dENvbnRlbnQgPSAnV2hlcmU6JztcbiAgICB0aGlzLnByZXBDaGlwcy5hcHBlbmRDaGlsZChwcmVwTGJsKTtcbiAgICBmb3IgKGNvbnN0IHByZXAgb2YgbGV2ZWwucHJlcG9zaXRpb25zKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgY2hpcC1idG4gcHJlcC1jaGlwJHtwcmVwID09PSBzZWxlY3RlZFByZXAgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gUFJFUF9MQUJFTFNbcHJlcF07XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFByZXAocHJlcCkpO1xuICAgICAgdGhpcy5wcmVwQ2hpcHMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICAvLyBMYW5kbWFyayBjaGlwc1xuICAgIHRoaXMubGFuZENoaXBzLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGxhbmRMYmwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgbGFuZExibC5jbGFzc05hbWUgPSAnY2hpcC1sYWJlbCc7XG4gICAgbGFuZExibC50ZXh0Q29udGVudCA9ICdMYW5kbWFyazonO1xuICAgIHRoaXMubGFuZENoaXBzLmFwcGVuZENoaWxkKGxhbmRMYmwpO1xuICAgIGZvciAoY29uc3QgbG0gb2YgbGV2ZWwubGFuZG1hcmtzKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgY2hpcC1idG4gbGFuZC1jaGlwJHtsbS5pZCA9PT0gc2VsZWN0ZWRMYW5kbWFyayA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBMQU5ETUFSS19MQUJFTFNbbG0uaWRdLnJlcGxhY2UoL150aGUgLywgJycpO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TZWxlY3RMYW5kbWFyayhsbS5pZCkpO1xuICAgICAgdGhpcy5sYW5kQ2hpcHMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVNlbnRlbmNlUHJldmlldyhzZWxlY3RlZFByb3AsIHNlbGVjdGVkUHJlcCwgc2VsZWN0ZWRMYW5kbWFyayk7XG4gIH1cblxuICB1cGRhdGVTZW50ZW5jZVByZXZpZXcoXG4gICAgcHJvcDogUHJvcElkLFxuICAgIHByZXA6IFByZXBvc2l0aW9uSWQgfCBudWxsLFxuICAgIGxhbmRtYXJrOiBMYW5kbWFya0lkIHwgbnVsbFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwcmVwVGV4dCA9IHByZXAgPyBQUkVQX0xBQkVMU1twcmVwXSA6ICdcdTIwMjYnO1xuICAgIGNvbnN0IGxhbmRUZXh0ID0gbGFuZG1hcmsgPyBMQU5ETUFSS19MQUJFTFNbbGFuZG1hcmtdIDogJ1x1MjAyNic7XG4gICAgdGhpcy5zZW50ZW5jZVByZXZpZXcuaW5uZXJIVE1MID1cbiAgICAgIGBQbGFjZSA8c3BhbiBjbGFzcz1cInNsb3QtYmFkZ2UgcHJvcFwiPiR7UFJPUF9MQUJFTFNbcHJvcF19PC9zcGFuPiBgICtcbiAgICAgIGA8c3BhbiBjbGFzcz1cInNsb3QtYmFkZ2UgcHJlcFwiPiR7cHJlcFRleHR9PC9zcGFuPiBgICtcbiAgICAgIGA8c3BhbiBjbGFzcz1cInNsb3QtYmFkZ2UgbGFuZFwiPiR7bGFuZFRleHR9PC9zcGFuPmA7XG4gIH1cblxuICB1cGRhdGVUaW1lQnV0dG9uKHRpbWVPZkRheTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRpbWVPZkRheSA+PSAwLjYpIHtcbiAgICAgIHRoaXMuYnRuVGltZS50ZXh0Q29udGVudCA9ICdcdUQ4M0NcdURGMTkgTmlnaHQnO1xuICAgICAgdGhpcy5idG5UaW1lLmNsYXNzTGlzdC5hZGQoJ25pZ2h0LWFjdGl2ZScpO1xuICAgIH0gZWxzZSBpZiAodGltZU9mRGF5ID49IDAuMzUpIHtcbiAgICAgIHRoaXMuYnRuVGltZS50ZXh0Q29udGVudCA9ICdcdUQ4M0NcdURGMDUgRHVzayc7XG4gICAgICB0aGlzLmJ0blRpbWUuY2xhc3NMaXN0LnJlbW92ZSgnbmlnaHQtYWN0aXZlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuVGltZS50ZXh0Q29udGVudCA9ICdcdTI2MDAgRGF5JztcbiAgICAgIHRoaXMuYnRuVGltZS5jbGFzc0xpc3QucmVtb3ZlKCduaWdodC1hY3RpdmUnKTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGVNdXRlQnV0dG9uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICB9XG5cbiAgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywga2luZDogJ2hpbnQnIHwgJ3N1Y2Nlc3MnLCBkdXJhdGlvbk1zID0gMzQwMCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3QudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3QuY2xhc3NOYW1lID0gYCR7a2luZH0gc2hvd2A7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgaGlkZVRvYXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMudG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICB9XG5cbiAgc2hvd01vZGFsKHRpdGxlOiBzdHJpbmcsIGJvZHk6IHN0cmluZywgYnV0dG9uTGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IHRpdGxlO1xuICAgIHRoaXMubW9kYWxUZXh0LnRleHRDb250ZW50ID0gYm9keTtcbiAgICB0aGlzLmJ0bk1vZGFsTmV4dC50ZXh0Q29udGVudCA9IGJ1dHRvbkxhYmVsO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgaGlkZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQUEsWUFBWUEsWUFBVztBQUN2QixTQUFTLHFCQUFxQjtBQUM5QixTQUFTLGtCQUFrQjs7O0FDMEQzQixJQUFNLDBCQUEwQjtBQUdoQyxJQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxTQUFTLGdCQUE4QztBQUNyRCxTQUFRLFdBQStDO0FBQ3pEO0FBRUEsU0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixNQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxXQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxFQUMzRDtBQUNBLFNBQU8sSUFBSSxRQUFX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RyxHQUFLLEdBQUcsRUFBSSxFQUFFO0FBQUEsUUFDM0QsS0FBSztBQUFlLGlCQUFPLEVBQUUsS0FBSyxFQUFFLEdBQUcsT0FBTyxHQUFHLEdBQUssR0FBRyxFQUFJLEVBQUU7QUFBQSxRQUMvRCxLQUFLO0FBQWUsaUJBQU8sRUFBRSxLQUFLLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBSyxHQUFHLE1BQU0sRUFBRTtBQUFBLFFBQzdELEtBQUs7QUFBZSxpQkFBTyxFQUFFLEtBQUssRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsUUFDNUQsS0FBSztBQUFlLGlCQUFPLEVBQUUsS0FBSyxFQUFFLEdBQUcsR0FBRyxHQUFHLE1BQU0sR0FBRyxFQUFJLEVBQUU7QUFBQSxRQUM1RCxLQUFLO0FBQWUsaUJBQU8sRUFBRSxLQUFLLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBSyxHQUFHLEVBQUksRUFBRTtBQUFBLE1BQzdEO0FBQ0E7QUFBQSxJQUVGLEtBQUs7QUFDSCxjQUFRLE1BQU07QUFBQSxRQUNaLEtBQUs7QUFBZSxpQkFBTyxFQUFFLEtBQUssRUFBRSxHQUFHLEdBQUcsR0FBRyxNQUFNLEdBQUcsS0FBSyxFQUFFO0FBQUEsUUFDN0QsS0FBSztBQUFlLGlCQUFPLEVBQUUsS0FBSyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUM1RCxLQUFLO0FBQWUsaUJBQU8sRUFBRSxLQUFLLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBSyxHQUFHLE1BQU0sRUFBRTtBQUFBLFFBQzdELEtBQUs7QUFBZSxpQkFBTyxFQUFFLEtBQUssRUFBRSxHQUFHLE1BQU0sR0FBRyxHQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsUUFDL0QsS0FBSztBQUFlLGlCQUFPLEVBQUUsS0FBSyxFQUFFLEdBQUcsR0FBRyxHQUFHLEtBQU0sR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUM3RCxLQUFLO0FBQWUsaUJBQU8sRUFBRSxLQUFLLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBSyxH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QUM7QUFBQSxNQUMzQyxjQUFjLEtBQUs7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsUUFBUSxFQUFFLEdBQUcsT0FBTyxFQUFFLEVBQUUsUUFBUSxDQUFDLENBQUMsR0FBRyxHQUFHLE9BQU8sRUFBRSxFQUFFLFFBQVEsQ0FBQyxDQUFDLEdBQUcsR0FBRyxPQUFPLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FBQyxFQUFFO0FBQUEsSUFDNUY7QUFFQSxRQUFJLE9BQU8sTUFBTTtBQUNmLGFBQU8sS0FBSyxRQUFRO0FBQUEsSUFDdEI7QUFBQSxFQUNGO0FBQUEsRUFFUSx1QkFBNkI7QUFDbkMsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLE9BQU87QUFBQSxRQUNMLFFBQVE7QUFBQSxRQUNSLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFlBQVk7QUFBQSxRQUNaLFlBQVksT0FBTztBQUFBLFFBQ25CLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxRQUNkLFlBQVksQ0FBQztBQUFBLFFBQ2IsUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDN0I7QUFBQSxNQUNBLEtBQUssQ0FBQyxZQUFvQjtBQUN4QixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixlQUFLLGVBQWUsSUFBSSxFQUFFO0FBQUEsUUFDNUI7QUFDQSxhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxPQUFPLE1BQU07QUFDWCxhQUFLLFNBQVM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsUUFBUSxNQUFNO0FBQ1osYUFBSyxTQUFTO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFdBQVcsTUFBTSxLQUFLLFVBQVU7QUFBQSxNQUNoQyxZQUFZLENBQUMsTUFBTSxLQUFLLFdBQVcsQ0FBQztBQUFBLE1BQ3BDLFdBQVcsQ0FBQyxHQUFHLE1BQU0sT0FBTyxLQUFLLFVBQVUsR0FBRyxNQUFNLEVBQUU7QUFBQSxNQUN0RCxnQkFBZ0IsTUFBTSxLQUFLLGVBQWU7QUFBQSxNQUMxQyxXQUFXLE1BQU0sS0FBSyxVQUFVO0FBQUEsTUFDaEMsY0FBYyxDQUFDLE1BQU0sS0FBSyxhQUFhLENBQUM7QUFBQSxJQUMxQztBQUNBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBQ0Y7QUFFQSxJQUFJLHdCQUF3QjsiLAogICJuYW1lcyI6IFsiVEhSRUUiLCAiZCIsICJUSFJFRSJdCn0K
