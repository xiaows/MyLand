interface Props {
  onRun: () => void;
  onReset: () => void;
  running: boolean;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
}

export default function ControlPanel({
  onRun,
  onReset,
  running,
  drawerOpen,
  onToggleDrawer,
}: Props) {
  const btnBase: React.CSSProperties = {
    padding: '10px 20px',
    fontSize: 15,
    fontWeight: 600,
    color: 'white',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      padding: '10px 16px',
      background: 'rgba(0,0,0,0.55)',
      backdropFilter: 'blur(8px)',
    }}>
      <button
        onClick={onRun}
        disabled={running}
        style={{
          ...btnBase,
          background: running ? '#777' : '#4CAF50',
          cursor: running ? 'not-allowed' : 'pointer',
        }}
      >
        {running ? '⏳ 运行中...' : '▶ 运行'}
      </button>

      <button
        onClick={onReset}
        style={{ ...btnBase, background: '#f44336' }}
      >
        ↺ 重置
      </button>

      <button
        onClick={onToggleDrawer}
        style={{
          ...btnBase,
          background: drawerOpen ? '#FF9800' : '#2196F3',
        }}
      >
        {drawerOpen ? '✕ 收起' : '🧩 编程'}
      </button>
    </div>
  );
}
