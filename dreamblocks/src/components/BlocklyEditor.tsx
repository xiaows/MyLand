import { useEffect, useRef } from 'react';
import * as Blockly from 'blockly';
import { toolbox } from '../blockly/toolbox';
import { registerBlocks } from '../blockly/blocks';
import { registerGenerators } from '../blockly/generators';

registerBlocks();
registerGenerators();

interface Props {
  onWorkspaceReady: (ws: Blockly.WorkspaceSvg) => void;
  visible?: boolean;
}

export default function BlocklyEditor({ onWorkspaceReady, visible }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<Blockly.WorkspaceSvg | null>(null);

  useEffect(() => {
    if (!containerRef.current || wsRef.current) return;

    const ws = Blockly.inject(containerRef.current, {
      toolbox,
      grid: { spacing: 20, length: 3, colour: '#ccc', snap: true },
      zoom: { controls: true, wheel: true, startScale: 1.0 },
      trashcan: true,
      sounds: false,
    });

    wsRef.current = ws;
    onWorkspaceReady(ws);

    return () => {
      ws.dispose();
      wsRef.current = null;
    };
  }, []);

  // Resize Blockly when drawer visibility changes
  useEffect(() => {
    if (visible && wsRef.current) {
      // Small delay to let CSS transition expose the container
      const timer = setTimeout(() => {
        Blockly.svgResize(wsRef.current!);
      }, 320);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%' }}
    />
  );
}
