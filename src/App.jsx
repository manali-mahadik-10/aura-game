import AuraScene from './scenes/AuraScene'
import CustomCursor from './components/CustomCursor'
import './index.css'

export default function App() {
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0,
      width: '100%', height: '100%',
      background: '#03010a',
      overflow: 'hidden',
    }}>

      {/* ── 3D Background Layer ── */}
      <AuraScene />

      {/* ── UI Overlay Layer ── */}
      <div style={{
        position: 'fixed',
        top: 0, left: 0,
        width: '100%', height: '100%',
        zIndex: 10,
        pointerEvents: 'none',
      }}>
        {/* Timestamp */}
        <div style={{
          position: 'absolute',
          top: '2rem',
          left: '2.5rem',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.75rem',
          letterSpacing: '0.15em',
          color: 'rgba(167, 139, 218, 0.5)',
          animation: 'pulse 4s ease-in-out infinite',
        }}>
          2:47 AM
        </div>

        {/* AURA title — top right */}
        <div style={{
          position: 'absolute',
          top: '2rem',
          right: '2.5rem',
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '1.1rem',
          fontWeight: 300,
          letterSpacing: '0.4em',
          color: 'rgba(196, 168, 255, 0.3)',
          textTransform: 'uppercase',
        }}>
          AURA
        </div>
      </div>

      {/* ── Custom Cursor ── */}
      <CustomCursor />

      {/* ── Keyframes ── */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50%       { opacity: 1;   }
        }
        * { cursor: none !important; }
      `}</style>
    </div>
  )
}