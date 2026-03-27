import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CELL_SIZE, isWall, MAZE_DATA } from './MazeMap';

// Direction: 0=north(-z), 1=east(+x), 2=south(+z), 3=west(-x)
const DIR_OFFSETS = [
  { dr: -1, dc: 0 }, // north
  { dr: 0, dc: 1 },  // east
  { dr: 1, dc: 0 },  // south
  { dr: 0, dc: -1 }, // west
];

const MOVE_DURATION = 300; // ms
const MODEL_URL = '/models/Knight.glb';

export class Player {
  mesh: THREE.Group;
  row: number;
  col: number;
  dir: number; // 0-3
  private mixer: THREE.AnimationMixer | null = null;
  private clips: THREE.AnimationClip[] = [];
  private currentAction: THREE.AnimationAction | null = null;
  private clock = new THREE.Clock();
  ready: Promise<void>;

  constructor(row: number, col: number) {
    this.mesh = new THREE.Group();
    this.row = row;
    this.col = col;
    this.dir = 1; // face east initially
    this.syncPosition();

    // Load GLB model async; `this.ready` resolves when done
    this.ready = this.loadModel();
  }

  private async loadModel(): Promise<void> {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(MODEL_URL);
    const model = gltf.scene;

    // Auto-scale model to fit within one cell
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const targetHeight = CELL_SIZE * 0.85;
    const scale = targetHeight / maxDim;
    model.scale.setScalar(scale);

    // Center horizontally, place feet on ground
    box.setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const minY = box.min.y;
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= minY;

    this.mesh.add(model);

    // Correct model facing direction: most GLB models face +Z, we need -Z
    model.rotation.y = Math.PI;

    // Setup animations
    if (gltf.animations.length > 0) {
      this.mixer = new THREE.AnimationMixer(model);
      this.clips = gltf.animations;
      // Play idle animation (first clip, or one named "Idle")
      const idle = this.clips.find(c => /idle/i.test(c.name)) || this.clips[0];
      if (idle) {
        this.currentAction = this.mixer.clipAction(idle);
        this.currentAction.play();
      }
      console.log('[Player] animations:', this.clips.map(c => c.name));
    }
  }

  /** Call in render loop to update animations */
  update() {
    if (this.mixer) {
      this.mixer.update(this.clock.getDelta());
    }
  }

  private playAnimation(name: RegExp, loop = true) {
    if (!this.mixer) return;
    const clip = this.clips.find(c => name.test(c.name));
    if (!clip) return;
    const action = this.mixer.clipAction(clip);
    if (this.currentAction === action) return;
    action.reset();
    action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    action.clampWhenFinished = !loop;
    if (this.currentAction) {
      action.crossFadeFrom(this.currentAction, 0.15, true);
    }
    action.play();
    this.currentAction = action;
  }

  private playIdle() {
    this.playAnimation(/idle/i);
  }

  private playWalk() {
    this.playAnimation(/walk|run/i);
  }

  private syncPosition() {
    this.mesh.position.set(
      this.col * CELL_SIZE,
      0,
      this.row * CELL_SIZE,
    );
    this.mesh.rotation.y = -this.dir * (Math.PI / 2);
  }

  reset(row: number, col: number) {
    this.row = row;
    this.col = col;
    this.dir = 1;
    this.syncPosition();
    this.playIdle();
  }

  turnLeft(): Promise<void> {
    return this.animateRotation(-1);
  }

  turnRight(): Promise<void> {
    return this.animateRotation(1);
  }

  moveForward(): Promise<boolean> {
    const offset = DIR_OFFSETS[this.dir];
    const newRow = this.row + offset.dr;
    const newCol = this.col + offset.dc;

    if (isWall(MAZE_DATA, newRow, newCol)) {
      return Promise.resolve(false);
    }

    return this.animateMove(newRow, newCol);
  }

  private animateRotation(delta: number): Promise<void> {
    return new Promise((resolve) => {
      const startY = this.mesh.rotation.y;
      const endY = startY - delta * (Math.PI / 2);
      const start = performance.now();

      const tick = () => {
        const t = Math.min((performance.now() - start) / MOVE_DURATION, 1);
        this.mesh.rotation.y = startY + (endY - startY) * t;
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          this.dir = ((this.dir + delta) % 4 + 4) % 4;
          this.mesh.rotation.y = -this.dir * (Math.PI / 2);
          resolve();
        }
      };
      requestAnimationFrame(tick);
    });
  }

  private animateMove(newRow: number, newCol: number): Promise<boolean> {
    this.playWalk();
    return new Promise((resolve) => {
      const startX = this.mesh.position.x;
      const startZ = this.mesh.position.z;
      const endX = newCol * CELL_SIZE;
      const endZ = newRow * CELL_SIZE;
      const start = performance.now();

      const tick = () => {
        const t = Math.min((performance.now() - start) / MOVE_DURATION, 1);
        const ease = t * (2 - t); // ease-out
        this.mesh.position.x = startX + (endX - startX) * ease;
        this.mesh.position.z = startZ + (endZ - startZ) * ease;
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          this.row = newRow;
          this.col = newCol;
          this.playIdle();
          resolve(true);
        }
      };
      requestAnimationFrame(tick);
    });
  }
}
