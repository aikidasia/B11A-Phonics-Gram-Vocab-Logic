import * as THREE from 'three';

export interface DioramaRig {
  root: THREE.Group;
  skyMaterial: THREE.ShaderMaterial;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  fillLight: THREE.DirectionalLight;
  lampLightA: THREE.PointLight;
  lampLightB: THREE.PointLight;
  windowGlowMat: THREE.MeshStandardMaterial;
  sunbeamMat: THREE.MeshBasicMaterial;
  dustPoints: THREE.Points;
  sparklePoints: THREE.Points;
  riverRug: THREE.Mesh;
  textures: THREE.Texture[];
  updateAtmosphere(timeOfDay: number, elapsed: number, lampPositions: THREE.Vector3[]): void;
  triggerCelebration(origin: THREE.Vector3): void;
  updateParticles(dt: number, elapsed: number): void;
}

export function createContactShadowDecal(radius = 0.42): THREE.Mesh {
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
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.015;
  mesh.renderOrder = 2;
  return mesh;
}

export function buildDioramaEnvironment(scene: THREE.Scene): DioramaRig {
  const root = new THREE.Group();
  root.name = 'DioramaRoom';
  scene.add(root);

  const texLoader = new THREE.TextureLoader();
  const woodTex = texLoader.load('assets/textures/wood_floor.jpg');
  woodTex.colorSpace = THREE.SRGBColorSpace;
  woodTex.wrapS = THREE.RepeatWrapping;
  woodTex.wrapT = THREE.RepeatWrapping;
  woodTex.repeat.set(3, 3);

  const wallTex = texLoader.load('assets/textures/wallpaper.jpg');
  wallTex.colorSpace = THREE.SRGBColorSpace;
  wallTex.wrapS = THREE.RepeatWrapping;
  wallTex.wrapT = THREE.RepeatWrapping;
  wallTex.repeat.set(2.5, 1.4);

  // ---------- 1. ATMOSPHERIC DAY-TO-NIGHT SKY DOME WITH TWINKLING STARS ----------
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uZenith: { value: new THREE.Color('#6ca8e8') },
      uHorizon: { value: new THREE.Color('#fde5c4') },
      uGround: { value: new THREE.Color('#c8a88a') },
      uNightFactor: { value: 0.0 },
      uTime: { value: 0.0 },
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
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(42, 32, 24), skyMaterial);
  scene.add(skyDome);

  // ---------- 2. TABLETOP DIORAMA BASEPLATE & CUTAWAY ROOM ----------
  const oakDarkMat = new THREE.MeshStandardMaterial({ color: '#6b4428', roughness: 0.62 });
  const oakTrimMat = new THREE.MeshStandardMaterial({ color: '#9c6b40', roughness: 0.55 });
  const floorMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.52, metalness: 0.02 });
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.78 });
  const wainscotMat = new THREE.MeshStandardMaterial({ color: '#efe3cf', roughness: 0.72 });
  const outerWallMat = new THREE.MeshStandardMaterial({ color: '#7a5236', roughness: 0.68 });

  // Thick wooden tabletop plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.42, 6.3), oakDarkMat);
  plinth.position.set(0, -0.22, 0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  root.add(plinth);

  // Subtle decorative brass rim around base
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d8ab4a', roughness: 0.3, metalness: 0.82 });
  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(6.38, 0.07, 6.38), brassMat);
  baseTrim.position.set(0, -0.39, 0);
  root.add(baseTrim);

  // Room floor (y = 0)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.06, 5.8), floorMat);
  floor.position.set(0, -0.03, 0);
  floor.receiveShadow = true;
  root.add(floor);

  // Cozy braided center rug (decorative, sits flat at y = 0.008)
  const rugGeo = new THREE.CylinderGeometry(1.75, 1.78, 0.024, 36);
  const rugMat = new THREE.MeshStandardMaterial({ color: '#d9b991', roughness: 0.92 });
  const rug = new THREE.Mesh(rugGeo, rugMat);
  rug.position.set(0, 0.012, 0.15);
  rug.scale.set(1.15, 1, 0.88);
  rug.receiveShadow = true;
  root.add(rug);

  const rugRing = new THREE.Mesh(
    new THREE.RingGeometry(1.32, 1.54, 36),
    new THREE.MeshStandardMaterial({ color: '#b86c4b', roughness: 0.92, side: THREE.DoubleSide })
  );
  rugRing.rotation.x = -Math.PI / 2;
  rugRing.position.set(0, 0.026, 0.15);
  rugRing.scale.set(1.15, 0.88, 1);
  rugRing.receiveShadow = true;
  root.add(rugRing);

  // Special blue woven "creek" runner rug (shown only on levels with the wooden bridge!)
  const riverRug = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.022, 5.2),
    new THREE.MeshStandardMaterial({ color: '#6ba8bd', roughness: 0.78 })
  );
  riverRug.position.set(0, 0.014, 0.0);
  riverRug.receiveShadow = true;
  riverRug.visible = false;
  root.add(riverRug);

  // Back wall (z = -2.9) — built with a real cozy window opening in the center-left!
  const wallH = 3.05;
  const wallT = 0.22;
  const backWallGroup = new THREE.Group();
  backWallGroup.position.set(0, 0, -2.9);
  root.add(backWallGroup);

  // Left pillar, right pillar, bottom sill, top header around window at x = [-1.5, -0.1], y = [1.05, 2.45]
  const backParts: Array<[number, number, number, number, number]> = [
    [-2.25, wallH / 2, 1.5, wallH, wallT], // left
    [1.45, wallH / 2, 3.1, wallH, wallT],  // right
    [-0.8, 0.525, 1.4, 1.05, wallT],       // under window
    [-0.8, 2.75, 1.4, 0.6, wallT],         // above window
  ];
  for (const [px, py, w, h, d] of backParts) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [
      outerWallMat, outerWallMat, outerWallMat, outerWallMat, wallMat, outerWallMat,
    ]);
    m.position.set(px, py, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    backWallGroup.add(m);
  }

  // Wainscoting & baseboard on back wall
  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(5.82, 0.76, 0.04), wainscotMat);
  backWainscot.position.set(0, 0.38, 0.12);
  backWainscot.receiveShadow = true;
  backWallGroup.add(backWainscot);

  const backTopTrim = new THREE.Mesh(new THREE.BoxGeometry(6.04, 0.1, 0.28), oakTrimMat);
  backTopTrim.position.set(0, wallH + 0.04, 0);
  backWallGroup.add(backTopTrim);

  // Cozy window frame, mullions & glowing sky pane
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
    color: '#fff6de',
    emissive: new THREE.Color('#ffe8b3'),
    emissiveIntensity: 0.85,
    roughness: 0.2,
    transparent: true,
    opacity: 0.38,
  });
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.38), windowGlowMat);
  winPane.position.set(winX, winY, 0.0);
  backWallGroup.add(winPane);

  // Soft volumetric-feel sunbeam slant entering from the window
  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: '#ffe9b8',
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const sunbeam = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 3.2), sunbeamMat);
  sunbeam.position.set(winX + 0.55, 1.15, -1.55);
  sunbeam.rotation.set(-0.62, 0.22, -0.18);
  root.add(sunbeam);

  // Left wall (x = -2.9)
  const leftWallGroup = new THREE.Group();
  leftWallGroup.position.set(-2.9, 0, 0);
  root.add(leftWallGroup);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, 6.02), [
    wallMat, outerWallMat, outerWallMat, outerWallMat, outerWallMat, outerWallMat,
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

  // Charming framed miniature art piece on left wall
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 1.18), oakDarkMat);
  frameOuter.position.set(0.13, 1.85, 0.2);
  leftWallGroup.add(frameOuter);
  const canvasArt = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.74, 1.0),
    new THREE.MeshStandardMaterial({ color: '#f3d8a8', roughness: 0.85 })
  );
  canvasArt.position.set(0.15, 1.85, 0.2);
  leftWallGroup.add(canvasArt);
  // Stylized hill & sun inside the painting
  const artHill = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.26, 0.92),
    new THREE.MeshStandardMaterial({ color: '#6b9468', roughness: 0.9 })
  );
  artHill.position.set(0.165, 1.63, 0.2);
  leftWallGroup.add(artHill);
  const artSun = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16),
    new THREE.MeshStandardMaterial({ color: '#e89643', roughness: 0.7 })
  );
  artSun.rotation.z = Math.PI / 2;
  artSun.position.set(0.165, 1.98, 0.42);
  leftWallGroup.add(artSun);

  // ---------- 3. CONSTANT-COUNT LIGHTING RIG (NO RUNTIME RECOMPILES) ----------
  const hemiLight = new THREE.HemisphereLight('#fff4de', '#8a6f5a', 1.35);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#fff0cf', 2.4);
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
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight('#b5d4ff', 0.6);
  fillLight.position.set(-6, 4.5, -4);
  scene.add(fillLight);

  // Two pooled warm lamp PointLights (always visible=true; intensity modulated smoothly!)
  const lampLightA = new THREE.PointLight('#ffba66', 0.0, 7.5, 1.6);
  lampLightA.position.set(-0.8, 1.0, -1.5);
  scene.add(lampLightA);

  const lampLightB = new THREE.PointLight('#ffba66', 0.0, 7.5, 1.6);
  lampLightB.position.set(0.8, 1.0, -1.5);
  scene.add(lampLightB);

  // Keep fog always attached so shaders never recompile
  scene.fog = new THREE.FogExp2('#f5e5cc', 0.012);

  // ---------- 4. FLOATING COZY DUST MOTES & CELEBRATION SPARKLES ----------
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
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: '#ffe9a8',
    size: 0.07,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);

  // Celebration sparkle burst pool
  const spCount = 36;
  const spPos = new Float32Array(spCount * 3);
  const spVel: THREE.Vector3[] = Array.from({ length: spCount }, () => new THREE.Vector3());
  let spLife = 0;
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const spMat = new THREE.PointsMaterial({
    color: '#ffd659',
    size: 0.16,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const sparklePoints = new THREE.Points(spGeo, spMat);
  root.add(sparklePoints);

  // Reusable color temps
  const cDayZenith = new THREE.Color('#6ba6e6');
  const cGoldZenith = new THREE.Color('#6b5b96');
  const cNightZenith = new THREE.Color('#131936');

  const cDayHorizon = new THREE.Color('#fce5c5');
  const cGoldHorizon = new THREE.Color('#f29c6b');
  const cNightHorizon = new THREE.Color('#27325c');

  const cDayGround = new THREE.Color('#cfa882');
  const cNightGround = new THREE.Color('#1a1829');

  const cSunDay = new THREE.Color('#fff1d0');
  const cSunGold = new THREE.Color('#ffb46b');
  const cMoonNight = new THREE.Color('#9cb8f0');

  const cHemiSkyDay = new THREE.Color('#fff5e0');
  const cHemiSkyNight = new THREE.Color('#687db8');
  const cHemiGndDay = new THREE.Color('#8f7058');
  const cHemiGndNight = new THREE.Color('#3b3248');

  const tmpColor = new THREE.Color();

  function lerp3Color(out: THREE.Color, a: THREE.Color, b: THREE.Color, c: THREE.Color, t: number): void {
    if (t < 0.5) {
      out.lerpColors(a, b, t * 2);
    } else {
      out.lerpColors(b, c, (t - 0.5) * 2);
    }
  }

  function updateAtmosphere(timeOfDay: number, elapsed: number, lampPositions: THREE.Vector3[]): void {
    const t = THREE.MathUtils.clamp(timeOfDay, 0, 1);

    lerp3Color(skyMaterial.uniforms.uZenith.value, cDayZenith, cGoldZenith, cNightZenith, t);
    lerp3Color(skyMaterial.uniforms.uHorizon.value, cDayHorizon, cGoldHorizon, cNightHorizon, t);
    skyMaterial.uniforms.uGround.value.lerpColors(cDayGround, cNightGround, t);
    skyMaterial.uniforms.uNightFactor.value = t;
    skyMaterial.uniforms.uTime.value = elapsed;

    // Match fog to horizon band
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(skyMaterial.uniforms.uHorizon.value);
    }

    // Sun -> Golden Hour -> Soft Moon directional light
    lerp3Color(sunLight.color, cSunDay, cSunGold, cMoonNight, t);
    sunLight.intensity = THREE.MathUtils.lerp(2.45, 1.05, t);
    const angle = THREE.MathUtils.lerp(0.7, -0.45, t);
    sunLight.position.set(Math.cos(angle) * 8.5, THREE.MathUtils.lerp(9.5, 7.2, t), 5.5);

    // Keep hemisphere fill comfortably bright even at night (>= 0.95) for crystal readability
    hemiLight.color.lerpColors(cHemiSkyDay, cHemiSkyNight, t);
    hemiLight.groundColor.lerpColors(cHemiGndDay, cHemiGndNight, t);
    hemiLight.intensity = THREE.MathUtils.lerp(1.35, 0.98, t);

    fillLight.intensity = THREE.MathUtils.lerp(0.55, 0.45, t);

    // Warm cozy table lamp glow ramps up beautifully from golden hour to starry evening
    const lampGlow = THREE.MathUtils.smoothstep(t, 0.25, 0.92);
    const flicker = 1.0 + Math.sin(elapsed * 4.5) * 0.03;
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
      // Ambient cozy room corner lamp warmth even when no twin lamps are placed
      lampLightA.position.set(-1.6, 1.5, -1.6);
      lampLightB.position.set(1.6, 1.3, 0.8);
      lampLightA.intensity = lampGlow * 2.4;
      lampLightB.intensity = lampGlow * 1.4;
    }

    // Window glow & sunbeam shift from warm afternoon beam to soft moonlight
    tmpColor.lerpColors(cSunDay, cMoonNight, t);
    windowGlowMat.emissive.copy(tmpColor);
    windowGlowMat.emissiveIntensity = THREE.MathUtils.lerp(0.95, 0.45, t);
    sunbeamMat.color.copy(tmpColor);
    sunbeamMat.opacity = THREE.MathUtils.lerp(0.13, 0.06, t);
  }

  function triggerCelebration(origin: THREE.Vector3): void {
    spLife = 1.6;
    const attr = spGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < spCount; i++) {
      attr.setXYZ(i, origin.x, origin.y + 0.4, origin.z);
      const a = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 1.6;
      spVel[i].set(Math.cos(a) * spd, 1.6 + Math.random() * 1.9, Math.sin(a) * spd);
    }
    attr.needsUpdate = true;
    spMat.opacity = 1.0;
  }

  function updateParticles(dt: number, elapsed: number): void {
    const dAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < dustCount; i++) {
      const y = dAttr.getY(i) + Math.sin(elapsed * 0.8 + dustPhases[i]) * 0.0018;
      const x = dAttr.getX(i) + Math.cos(elapsed * 0.5 + dustPhases[i]) * 0.0012;
      dAttr.setXY(i, x, y);
    }
    dAttr.needsUpdate = true;

    if (spLife > 0) {
      spLife = Math.max(0, spLife - dt);
      const sAttr = spGeo.getAttribute('position') as THREE.BufferAttribute;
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
    updateParticles,
  };
}
