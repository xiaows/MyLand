import { useRef, useState, useCallback } from 'react';
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import GameView from './components/GameView';
import BlocklyEditor from './components/BlocklyEditor';
import ControlPanel from './components/ControlPanel';
import { GameEngine } from './game/GameEngine';
import { executeCode } from './runtime/interpreter';

const DRAWER_HEIGHT = '45vh';

function App() {
  const engineRef = useRef<GameEngine | null>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleRun = useCallback(async () => {
    if (!engineRef.current || !workspaceRef.current || running) return;

    const code = javascriptGenerator.workspaceToCode(workspaceRef.current);
    console.log('[DreamBlocks] generated code:', JSON.stringify(code));
    if (!code.trim()) {
      setMessage('请先拖拽积木编写程序！');
      return;
    }

    // Close drawer when running
    setDrawerOpen(false);
    setRunning(true);
    setMessage('');
    abortRef.current = new AbortController();

    try {
      await executeCode(
        code,
        engineRef.current.player,
        abortRef.current.signal,
        () => setMessage('恭喜！成功到达终点！'),
      );
    } catch (e: any) {
      if (e.message !== 'aborted') {
        setMessage('运行出错: ' + e.message);
      }
    } finally {
      setRunning(false);
    }
  }, [running]);

  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    engineRef.current?.resetPlayer();
    setRunning(false);
    setMessage('');
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* 3D scene — fullscreen background */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
        <GameView onEngine={(e) => { engineRef.current = e; }} />
      </div>

      {/* Message toast */}
      {message && (
        <div style={{
          position: 'fixed',
          top: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 30,
          padding: '10px 24px',
          borderRadius: 8,
          fontSize: 16,
          fontWeight: 'bold',
          background: message.includes('成功') ? '#e8f5e9' : '#fff3e0',
          color: message.includes('成功') ? '#2e7d32' : '#e65100',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        }}>
          {message}
        </div>
      )}

      {/* Floating control bar */}
      <div style={{
        position: 'fixed',
        bottom: drawerOpen ? DRAWER_HEIGHT : 0,
        left: 0,
        right: 0,
        zIndex: 20,
        transition: 'bottom 0.3s ease',
      }}>
        <ControlPanel
          onRun={handleRun}
          onReset={handleReset}
          running={running}
          drawerOpen={drawerOpen}
          onToggleDrawer={() => setDrawerOpen(v => !v)}
        />
      </div>

      {/* Blockly drawer */}
      <div style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        height: DRAWER_HEIGHT,
        zIndex: 10,
        background: '#fff',
        transform: drawerOpen ? 'translateY(0)' : 'translateY(100%)',
        transition: 'transform 0.3s ease',
        boxShadow: drawerOpen ? '0 -4px 20px rgba(0,0,0,0.15)' : 'none',
      }}>
        <BlocklyEditor onWorkspaceReady={(ws) => { workspaceRef.current = ws; }} visible={drawerOpen} />
      </div>
    </div>
  );
}

export default App;
