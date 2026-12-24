import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CozyAudio } from './audio';
import { buildDioramaEnvironment, createContactShadowDecal, type DioramaRig } from './diorama';
import { getLocalAnchor, LANDMARK_LABELS, LEVELS, PREP_LABELS, PROP_LABELS } from './levels';
import { warmupShaders } from './shaderWarmup';
import type {
  GameHandle,
  GameStateSnapshot,
  LandmarkId,
  PrepositionId,
  PropId,
} from './types';
import { DioramaUI } from './ui';

interface PropEntity {
  id: PropId;
  group: THREE.Group;
  model: THREE.Object3D;
  shadow: THREE.Mesh;
  prep: PrepositionId | null;
  landmark: LandmarkId | null;
  // Smooth arc animation state
  animating: boolean;
  animTime: number;
  animDuration: number;
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  arcHeight: number;
  baseScale: number;
  // Cat-specific articulated pivots
  headPivot?: THREE.Object3D;
  tailPivot?: THREE.Object3D;
}

class PawsAndPrepositionsGame {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private timer = new THREE.Timer();
  private diorama: DioramaRig;
  private audio = new CozyAudio();
  private ui: DioramaUI;

  // Loaded GLB templates
  private templates = new Map<string, THREE.Object3D>();
  private levelGroup = new THREE.Group();
  private propEntities = new Map<PropId, PropEntity>();
  private landmarkNodes = new Map<LandmarkId, THREE.Object3D>();
  private lampWorldPositions: THREE.Vector3[] = [];
  private lampShadeMaterials: THREE.MeshStandardMaterial[] = [];
  private selectionRing: THREE.Mesh;

  // Game state
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private levelIndex = 0;
  private score = 0;
  private elapsed = 0;
  private timeOfDay = 0.0;
  private targetTimeOfDay = 0.0;

  // Phrase builder selection for current prop
  private selectedProp: PropId = 'cat';
  private draftPrep: PrepositionId | null = null;
  private draftLandmark: LandmarkId | null = null;

  // Cat reaction animation timers
  private catCelebrateTimer = 0;
  private catCuriousTimer = 0;
  private levelCleared = false;
  private modalTimeout: number | null = null;

  private readonly defaultCamPos = new THREE.Vector3(5.9, 5.2, 6.3);
  private readonly defaultTarget = new THREE.Vector3(0.0, 0.25, 0.15);

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.copy(this.defaultCamPos);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.copy(this.defaultTarget);
    this.controls.minDistance = 4.6;
    this.controls.maxDistance = 12.0;
    this.controls.minPolarAngle = 0.28;
    this.controls.maxPolarAngle = Math.PI * 0.455;
    this.controls.enablePan = false;

    this.diorama = buildDioramaEnvironment(this.scene);
    this.scene.add(this.levelGroup);

    // Subtle glowing selection ring that sits under the currently selected prop
    const ringGeo = new THREE.RingGeometry(0.32, 0.40, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#ffbe4f',
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.selectionRing = new THREE.Mesh(ringGeo, ringMat);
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
      onModalNext: () => this.handleModalNext(),
    });

    this.onResize();
    window.addEventListener('resize', () => this.onResize());
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.paused = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.paused = false;
    });

    this.registerWindowHandle();
    void this.boot();
  }

  private async boot(): Promise<void> {
    const loader = new GLTFLoader();
    const [catGltf, propsGltf, furnGltf] = await Promise.all([
      loader.loadAsync('assets/models/cat.glb'),
      loader.loadAsync('assets/models/props.glb'),
      loader.loadAsync('assets/models/furniture.glb'),
      this.audio.init(),
    ]);

    const registerChildren = (root: THREE.Object3D) => {
      for (const child of root.children) {
        child.traverse((node) => {
          if (node instanceof THREE.Mesh) {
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

    // Load Room 1 behind the live title screen so the diorama is immediately alive!
    this.loadLevel(0, true);
    this.ui.updateMuteButton(this.audio.isMuted());

    // Async WebGL2 shader warm-up before enabling Start CTA
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      textures: this.diorama.textures,
    });

    this.ui.setReady();
    this.timer.reset();
    requestAnimationFrame((t) => this.loop(t));
  }

  private onResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    // Slightly wider FOV on portrait / narrow viewports so the full miniature room stays framed
    this.camera.fov = w < h ? 48 : w < 900 ? 42 : 38;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  private cloneTemplate(name: string): THREE.Object3D {
    const src = this.templates.get(name);
    if (!src) {
      return new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.4, 0.4),
        new THREE.MeshStandardMaterial({ color: '#d8a06a' })
      );
    }
    const clone = src.clone(true);
    // Clone materials on lamp shades so emissive intensity can be animated cleanly
    clone.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
        if (node.name === 'LampShade' || node.name === 'LampGlow') {
          node.material = (node.material as THREE.Material).clone();
        }
      }
    });
    return clone;
  }

  private createLandmarkNode(id: LandmarkId): THREE.Object3D {
    const group = new THREE.Group();
    group.name = `Landmark_${id}`;

    if (id === 'oak_table') {
      const m = this.cloneTemplate('OakTable');
      group.add(m);
    } else if (id === 'bookshelf') {
      const m = this.cloneTemplate('Bookshelf');
      m.rotation.y = Math.PI; // Open shelves face +Z
      group.add(m);
    } else if (id === 'cushion') {
      const m = this.cloneTemplate('Cushion');
      group.add(m);
    } else if (id === 'wooden_bridge') {
      const m = this.cloneTemplate('WoodenBridge');
      group.add(m);
    } else if (id === 'treasure_chest') {
      const m = this.cloneTemplate('TreasureChest');
      m.rotation.y = Math.PI; // Lock & open interior face +Z
      group.add(m);
    } else if (id === 'twin_lamps') {
      // Cozy low oak console table with two matching TableLamps on either end
      const consoleTop = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.08, 0.68),
        new THREE.MeshStandardMaterial({ color: '#8a5b36', roughness: 0.56 })
      );
      consoleTop.position.set(0, 0.30, 0);
      consoleTop.castShadow = true;
      consoleTop.receiveShadow = true;
      group.add(consoleTop);

      const legMat = new THREE.MeshStandardMaterial({ color: '#633e22', roughness: 0.62 });
      for (const [lx, lz] of [[-0.88, -0.24], [0.88, -0.24], [-0.88, 0.24], [0.88, 0.24]]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.28, 0.10), legMat);
        leg.position.set(lx, 0.14, lz);
        leg.castShadow = true;
        leg.receiveShadow = true;
        group.add(leg);
      }

      for (const sideX of [-0.68, 0.68]) {
        const lamp = this.cloneTemplate('TableLamp');
        lamp.position.set(sideX, 0.34, 0);
        lamp.traverse((node) => {
          if (node instanceof THREE.Mesh && (node.name === 'LampShade' || node.name === 'LampGlow')) {
            if (node.material instanceof THREE.MeshStandardMaterial) {
              this.lampShadeMaterials.push(node.material);
            }
          }
        });
        group.add(lamp);
      }
    }

    return group;
  }

  private createPropEntity(id: PropId): PropEntity {
    const group = new THREE.Group();
    group.name = `Prop_${id}`;

    let templateName = 'CuriousCat';
    let scale = 1.0;
    let shadowRadius = 0.34;
    let faceForward = false;

    if (id === 'cat') {
      templateName = 'CuriousCat';
      scale = 0.96;
      shadowRadius = 0.36;
      faceForward = true;
    } else if (id === 'key') {
      templateName = 'GoldenKey';
      scale = 1.15;
      shadowRadius = 0.26;
    } else if (id === 'yarn') {
      templateName = 'YarnBall';
      scale = 1.08;
      shadowRadius = 0.26;
    } else if (id === 'teacup') {
      templateName = 'Teacup';
      scale = 1.12;
      shadowRadius = 0.26;
    } else if (id === 'musicbox') {
      templateName = 'MusicBox';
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

    const headPivot = id === 'cat' ? model.getObjectByName('HeadPivot') ?? undefined : undefined;
    const tailPivot = id === 'cat' ? model.getObjectByName('TailPivot') ?? undefined : undefined;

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
      startPos: new THREE.Vector3(),
      endPos: new THREE.Vector3(),
      arcHeight: 0.6,
      baseScale: scale,
      headPivot,
      tailPivot,
    };
  }

  private loadLevel(index: number, instantTime = false): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = LEVELS[this.levelIndex];
    this.levelCleared = false;
    this.catCelebrateTimer = 0;
    this.catCuriousTimer = 0;
    if (this.modalTimeout !== null) {
      window.clearTimeout(this.modalTimeout);
      this.modalTimeout = null;
    }

    // Clear previous room entities
    while (this.levelGroup.children.length > 0) {
      this.levelGroup.remove(this.levelGroup.children[0]);
    }
    this.propEntities.clear();
    this.landmarkNodes.clear();
    this.lampWorldPositions = [];
    this.lampShadeMaterials = [];

    // Show blue creek runner rug only when the wooden bridge is in this room
    const hasBridge = level.landmarks.some((l) => l.id === 'wooden_bridge');
    this.diorama.riverRug.visible = hasBridge;

    // Spawn landmarks
    for (const lm of level.landmarks) {
      const node = this.createLandmarkNode(lm.id);
      node.position.set(lm.position.x, lm.position.y, lm.position.z);
      if (lm.rotationY) node.rotation.y = lm.rotationY;
      this.levelGroup.add(node);
      this.landmarkNodes.set(lm.id, node);

      if (lm.id === 'twin_lamps') {
        this.lampWorldPositions.push(
          new THREE.Vector3(lm.position.x - 0.68, lm.position.y + 1.0, lm.position.z),
          new THREE.Vector3(lm.position.x + 0.68, lm.position.y + 1.0, lm.position.z)
        );
      }
    }

    // Spawn movable props at their starting floor positions
    for (const propId of level.props) {
      const entity = this.createPropEntity(propId);
      const initPos = level.initialPositions[propId] ?? { x: 1.2, y: 0, z: 1.2 };
      entity.group.position.set(initPos.x, initPos.y, initPos.z);
      this.levelGroup.add(entity.group);
      this.propEntities.set(propId, entity);
    }

    // Set initial Day-to-Night atmosphere target
    this.targetTimeOfDay = level.timeOfDay;
    if (instantTime) {
      this.timeOfDay = level.timeOfDay;
    }
    this.ui.updateTimeButton(this.targetTimeOfDay);

    // Select first prop in the level
    this.selectedProp = level.props[0];
    this.draftPrep = null;
    this.draftLandmark = null;
    this.syncUI();
    this.syncStateSnapshot();
  }

  private syncUI(): void {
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

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.screen = 'playing';
    this.score = 0;
    this.ui.showGameplay();
    this.loadLevel(0, false);
    this.resetCamera();
    this.syncStateSnapshot();
  }

  public selectProp(propId: PropId): void {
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

  private onPickPreposition(prep: PrepositionId): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.draftPrep = prep;
    // If a landmark is already chosen, immediately snap the prop!
    if (this.draftLandmark) {
      this.placeProp(this.selectedProp, this.draftPrep, this.draftLandmark);
    } else {
      // Auto-select the first landmark if only 1 exists, otherwise wait for landmark tap
      const level = LEVELS[this.levelIndex];
      if (level.landmarks.length === 1) {
        this.draftLandmark = level.landmarks[0].id;
        this.placeProp(this.selectedProp, this.draftPrep, this.draftLandmark);
      } else {
        this.syncUI();
      }
    }
  }

  private onPickLandmark(landmark: LandmarkId): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.draftLandmark = landmark;
    if (this.draftPrep) {
      this.placeProp(this.selectedProp, this.draftPrep, this.draftLandmark);
    } else {
      this.syncUI();
    }
  }

  public placeProp(propId: PropId, prep: PrepositionId, landmark: LandmarkId): void {
    const entity = this.propEntities.get(propId);
    const lmNode = this.landmarkNodes.get(landmark);
    if (!entity || !lmNode) return;

    this.selectedProp = propId;
    this.draftPrep = prep;
    this.draftLandmark = landmark;

    const anchor = getLocalAnchor(landmark, prep);
    const localVec = new THREE.Vector3(anchor.pos.x, anchor.pos.y, anchor.pos.z);

    // Apply landmark rotation & world translation
    lmNode.updateMatrixWorld(true);
    const worldTarget = localVec.applyMatrix4(lmNode.matrixWorld);

    // Slight offset if another prop is already sitting on the exact same spot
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
    if (propId === 'cat') {
      this.audio.playMeow();
    }
    this.syncUI();
    this.syncStateSnapshot();
  }

  public runComfortTest(): boolean {
    if (this.screen !== 'playing' || this.levelCleared) return false;
    this.audio.unlockAndStartBgm();

    const level = LEVELS[this.levelIndex];
    const missing: string[] = [];

    for (const goal of level.goals) {
      const entity = this.propEntities.get(goal.propId);
      if (!entity || entity.prep !== goal.prep || entity.landmark !== goal.landmark) {
        if (!entity || !entity.prep || !entity.landmark) {
          missing.push(
            `Place the ${PROP_LABELS[goal.propId]} ${PREP_LABELS[goal.prep]} ${LANDMARK_LABELS[goal.landmark]}.`
          );
        } else {
          missing.push(
            `The ${PROP_LABELS[goal.propId]} is ${PREP_LABELS[entity.prep]} ${LANDMARK_LABELS[entity.landmark]} — try ${PREP_LABELS[goal.prep]} ${LANDMARK_LABELS[goal.landmark]}!`
          );
        }
      }
    }

    if (missing.length === 0) {
      // SUCCESS!
      this.levelCleared = true;
      this.score += 100;
      this.catCelebrateTimer = 2.4;
      this.audio.playPurr();
      this.audio.playSuccess();

      const cat = this.propEntities.get('cat');
      const origin = cat ? cat.group.position : new THREE.Vector3(0, 0.5, 0);
      this.diorama.triggerCelebration(origin);
      this.ui.showToast('Purr-fect placement! The curious cat approves!', 'success', 2600);
      this.syncUI();
      this.syncStateSnapshot();

      const isFinal = this.levelIndex >= LEVELS.length - 1;
      this.modalTimeout = window.setTimeout(() => {
        if (isFinal) {
          this.screen = 'gameover';
          this.ui.showModal(
            'Master Set-Designer!',
            `You arranged all ${LEVELS.length} cozy rooms from sunny afternoon to starry evening! Final Score: ★ ${this.score}`,
            'Play Again'
          );
        } else {
          this.ui.showModal('Purr-fect!', level.successNote, 'Next Room →');
        }
        this.syncStateSnapshot();
      }, 1150);

      return true;
    } else {
      // GENTLE HINT
      this.catCuriousTimer = 1.4;
      this.audio.playHint();
      this.audio.playMeow();
      this.ui.showToast(`Hint: ${missing[0]}`, 'hint', 4200);
      return false;
    }
  }

  private handleModalNext(): void {
    this.audio.playClick();
    this.ui.hideModal();
    if (this.levelIndex >= LEVELS.length - 1) {
      this.startGame();
    } else {
      this.nextLevel();
    }
  }

  public nextLevel(): void {
    if (this.levelIndex + 1 < LEVELS.length) {
      this.screen = 'playing';
      this.ui.hideModal();
      this.loadLevel(this.levelIndex + 1, false);
    } else {
      this.screen = 'gameover';
      this.syncStateSnapshot();
    }
  }

  public setTimeOfDay(val: number): void {
    this.targetTimeOfDay = THREE.MathUtils.clamp(val, 0, 1);
    this.ui.updateTimeButton(this.targetTimeOfDay);
  }

  private toggleDayNight(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playTimeShift();
    // Cycle Sunny Afternoon -> Golden Hour -> Starry Evening
    if (this.targetTimeOfDay < 0.35) {
      this.targetTimeOfDay = 0.55;
    } else if (this.targetTimeOfDay < 0.75) {
      this.targetTimeOfDay = 1.0;
    } else {
      this.targetTimeOfDay = 0.0;
    }
    this.ui.updateTimeButton(this.targetTimeOfDay);
  }

  private resetCamera(): void {
    this.audio.playClick();
    this.camera.position.copy(this.defaultCamPos);
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();
  }

  private toggleMute(): void {
    this.audio.unlockAndStartBgm();
    const muted = this.audio.toggleMute();
    this.ui.updateMuteButton(muted);
  }

  private stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Smooth day-to-night interpolation
    this.timeOfDay += (this.targetTimeOfDay - this.timeOfDay) * Math.min(1, dt * 2.4);
    this.diorama.updateAtmosphere(this.timeOfDay, this.elapsed, this.lampWorldPositions);

    // Animate lamp shade warm emissive glow in evening
    const nightGlow = THREE.MathUtils.smoothstep(this.timeOfDay, 0.2, 0.9);
    for (const mat of this.lampShadeMaterials) {
      mat.emissive.set('#ffbb5c');
      mat.emissiveIntensity = THREE.MathUtils.lerp(0.15, 1.35, nightGlow);
    }

    // Gentle turntable drift on the Title screen
    if (this.screen === 'title') {
      const a = this.elapsed * 0.22;
      this.camera.position.set(Math.cos(a) * 7.8, 4.9, Math.sin(a) * 7.8);
      this.camera.lookAt(this.defaultTarget);
    } else {
      this.controls.update();
    }

    // Update prop arc-snapping and idle charm
    for (const entity of this.propEntities.values()) {
      if (entity.animating) {
        entity.animTime += dt;
        const u = Math.min(1, entity.animTime / entity.animDuration);
        // Smooth easeOutCubic horizontal, parabolic arc vertical
        const ease = 1 - Math.pow(1 - u, 3);
        entity.group.position.lerpVectors(entity.startPos, entity.endPos, ease);
        entity.group.position.y += Math.sin(u * Math.PI) * entity.arcHeight;

        // Subtle tactile squash-and-stretch on takeoff & landing
        const stretch = 1 + Math.sin(u * Math.PI) * 0.14;
        const squash = 1 / Math.sqrt(stretch);
        entity.model.scale.set(
          entity.baseScale * squash,
          entity.baseScale * stretch,
          entity.baseScale * squash
        );

        // Hide contact shadow slightly when airborne
        entity.shadow.scale.setScalar(Math.max(0.45, 1 - Math.sin(u * Math.PI) * 0.45));

        if (u >= 1) {
          entity.animating = false;
          entity.group.position.copy(entity.endPos);
          entity.model.scale.setScalar(entity.baseScale);
          entity.shadow.scale.setScalar(1);
        }
      }

      // Articulated Curious Cat idle & reaction animations
      if (entity.id === 'cat') {
        if (entity.tailPivot) {
          const wagSpeed = this.catCelebrateTimer > 0 ? 11.0 : 2.8;
          entity.tailPivot.rotation.z = Math.sin(this.elapsed * wagSpeed) * 0.28;
        }
        if (entity.headPivot) {
          if (this.catCuriousTimer > 0) {
            entity.headPivot.rotation.z = Math.sin(this.elapsed * 7.5) * 0.34;
          } else if (this.catCelebrateTimer > 0) {
            entity.headPivot.rotation.x = Math.sin(this.elapsed * 10.0) * 0.18;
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

    // Position glowing selection ring beneath currently selected prop in playing mode
    const activeProp = this.propEntities.get(this.selectedProp);
    if (this.screen === 'playing' && activeProp) {
      this.selectionRing.visible = true;
      this.selectionRing.position.set(
        activeProp.group.position.x,
        activeProp.group.position.y + 0.025,
        activeProp.group.position.z
      );
      const pulse = 1.0 + Math.sin(this.elapsed * 4.2) * 0.08;
      this.selectionRing.scale.setScalar(pulse);
    } else {
      this.selectionRing.visible = false;
    }

    this.diorama.updateParticles(dt, this.elapsed);
  }

  private loop(time: number): void {
    requestAnimationFrame((t) => this.loop(t));
    this.timer.update(time);
    const dt = Math.min(this.timer.getDelta(), 0.05);

    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.renderer.render(this.scene, this.camera);
  }

  private syncStateSnapshot(): void {
    const placements: Record<string, { prep: string | null; landmark: string | null }> = {};
    for (const [id, ent] of this.propEntities.entries()) {
      placements[id] = { prep: ent.prep, landmark: ent.landmark };
    }
    const cat = this.propEntities.get('cat');
    const p = cat ? cat.group.position : { x: 0, y: 0, z: 0 };

    const snap: GameStateSnapshot = {
      screen: this.screen,
      score: this.score,
      lives: 3,
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      timeOfDay: Number(this.timeOfDay.toFixed(2)),
      selectedProp: this.selectedProp,
      placements,
      player: { x: Number(p.x.toFixed(2)), y: Number(p.y.toFixed(2)), z: Number(p.z.toFixed(2)) },
    };

    if (window.game) {
      window.game.state = snap;
    }
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      state: {
        screen: 'title',
        score: 0,
        lives: 3,
        levelIndex: 0,
        levelCount: LEVELS.length,
        timeOfDay: 0,
        selectedProp: 'cat',
        placements: {},
        player: { x: 0, y: 0, z: 0 },
      },
      sim: (seconds: number) => {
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
      setTimeOfDay: (v) => this.setTimeOfDay(v),
    };
    window.game = handle;
  }
}

new PawsAndPrepositionsGame();
