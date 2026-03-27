import * as THREE from 'three';

// 0=path, 1=wall, 2=start, 3=goal
export const MAZE_DATA: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 0, 0, 1, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 1],
  [1, 0, 1, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 1, 1, 0, 1],
  [1, 1, 1, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 1, 0, 3, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
];

export const CELL_SIZE = 2;

export function findCell(maze: number[][], value: number): { row: number; col: number } | null {
  for (let r = 0; r < maze.length; r++) {
    for (let c = 0; c < maze[r].length; c++) {
      if (maze[r][c] === value) return { row: r, col: c };
    }
  }
  return null;
}

export function isWall(maze: number[][], row: number, col: number): boolean {
  if (row < 0 || row >= maze.length || col < 0 || col >= maze[0].length) return true;
  return maze[row][col] === 1;
}

export function buildMazeMesh(maze: number[][]): THREE.Group {
  const group = new THREE.Group();
  const wallGeo = new THREE.BoxGeometry(CELL_SIZE, CELL_SIZE * 1.2, CELL_SIZE);
  const wallMat = new THREE.MeshLambertMaterial({ color: 0x8B7355 });
  const floorGeo = new THREE.BoxGeometry(CELL_SIZE, 0.1, CELL_SIZE);
  const floorMat = new THREE.MeshLambertMaterial({ color: 0xCCCCCC });
  const goalMat = new THREE.MeshLambertMaterial({ color: 0x44FF44 });

  for (let r = 0; r < maze.length; r++) {
    for (let c = 0; c < maze[r].length; c++) {
      const x = c * CELL_SIZE;
      const z = r * CELL_SIZE;

      if (maze[r][c] === 1) {
        const wall = new THREE.Mesh(wallGeo, wallMat);
        wall.position.set(x, CELL_SIZE * 0.6, z);
        group.add(wall);
      } else {
        const floor = new THREE.Mesh(floorGeo, maze[r][c] === 3 ? goalMat : floorMat);
        floor.position.set(x, 0, z);
        group.add(floor);
      }
    }
  }

  return group;
}
