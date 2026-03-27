import { Player } from '../game/Player';
import { findCell, MAZE_DATA } from '../game/MazeMap';

export async function executeCode(
  code: string,
  player: Player,
  signal: AbortSignal,
  onGoalReached: () => void,
): Promise<void> {
  const goal = findCell(MAZE_DATA, 3)!;

  const moveForward = async () => {
    if (signal.aborted) throw new Error('aborted');
    await player.moveForward();
    if (player.row === goal.row && player.col === goal.col) {
      onGoalReached();
    }
  };

  const turnLeft = async () => {
    if (signal.aborted) throw new Error('aborted');
    await player.turnLeft();
  };

  const turnRight = async () => {
    if (signal.aborted) throw new Error('aborted');
    await player.turnRight();
  };

  const fn = new Function(
    'moveForward',
    'turnLeft',
    'turnRight',
    `return (async () => {\n${code}\n})();`,
  );

  try {
    await fn(moveForward, turnLeft, turnRight);
  } catch (e: any) {
    if (e.message === 'aborted') return;
    throw e;
  }
}
