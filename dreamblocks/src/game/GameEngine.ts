import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildMazeMesh, CELL_SIZE, findCell, MAZE_DATA } from './MazeMap';
import { Player } from './Player';

export class GameEngine {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  player: Player;
  private animId: number | null = null;
  private controls: OrbitControls;

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB);

    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 200);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // OrbitControls — mouse drag to rotate, scroll to zoom
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;
    this.controls.minDistance = 3;
    this.controls.maxDistance = 30;
    this.controls.maxPolarAngle = Math.PI * 0.48; // prevent going below ground
    this.controls.minPolarAngle = 0.2;             // prevent flipping to top-down

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(10, 15, 10);
    this.scene.add(dir);

    // Maze
    const maze = buildMazeMesh(MAZE_DATA);
    this.scene.add(maze);

    // Player
    const start = findCell(MAZE_DATA, 2)!;
    this.player = new Player(start.row, start.col);
    this.scene.add(this.player.mesh);

    // Set initial camera & target on player
    const pp = this.player.mesh.position;
    this.controls.target.set(pp.x, 1.5, pp.z);
    this.camera.position.set(pp.x, 3, pp.z + 6);

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    this.startLoop();
  }

  private startLoop() {
    const render = () => {
      this.animId = requestAnimationFrame(render);
      this.player.update();

      // Smoothly follow player position with OrbitControls target
      const pp = this.player.mesh.position;
      this.controls.target.lerp(new THREE.Vector3(pp.x, 1.5, pp.z), 0.08);
      this.controls.update();

      this.renderer.render(this.scene, this.camera);
    };
    render();
  }

  resetPlayer() {
    const start = findCell(MAZE_DATA, 2)!;
    this.player.reset(start.row, start.col);
  }

  dispose() {
    if (this.animId !== null) cancelAnimationFrame(this.animId);
    this.controls.dispose();
    this.renderer.domElement.remove();
    this.renderer.dispose();
  }
}
