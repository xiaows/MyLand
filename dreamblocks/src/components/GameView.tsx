import { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';

interface Props {
  onEngine: (engine: GameEngine) => void;
}

export default function GameView({ onEngine }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    // Clear any leftover canvas from StrictMode remount
    containerRef.current.innerHTML = '';
    const engine = new GameEngine(containerRef.current);
    onEngine(engine);
    return () => {
      engine.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', overflow: 'hidden' }}
    />
  );
}
