/**
 * GlassCard — exact replica of sc-datav's card styling (Demo0 pattern)
 * 
 * From sc-datav source (pages/Demo0/panel/index.tsx):
 *   - backdrop-filter: blur(10px)
 *   - border: 1px solid rgba(141, 141, 141, 0.2)
 *   - border-radius: 4px
 *   - ::before with card_bg.jpg texture at opacity 0.2
 *   - color: #ffffff
 *   - pointer-events: auto
 */
import { useRef, useEffect } from 'react'

const CARD_ID_CACHE = {}

let uidCounter = 0
const nextId = () => `datav-card-style-${++uidCounter}`

export default function DatavCard({ children, style, className, onClick, title, ...rest }) {
  const idRef = useRef(null)
  if (!idRef.current) idRef.current = nextId()

  return (
    <>
      {/* Inject sc-datav card ::before texture via separate style tag */}
      <style>{`
        #${idRef.current} {
          position: relative;
          color: #ffffff;
          pointer-events: auto;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(141, 141, 141, 0.2);
          border-radius: 4px;
          background: rgba(18, 22, 36, 0.65);
        }
        #${idRef.current}::before {
          content: '';
          position: absolute;
          inset: 0;
          background: 
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 2px,
              rgba(255,255,255,0.015) 2px,
              rgba(255,255,255,0.015) 4px
            ),
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 2px,
              rgba(255,255,255,0.015) 2px,
              rgba(255,255,255,0.015) 4px
            );
          background-size: 100px 100px;
          opacity: 0.3;
          border-radius: 4px;
          z-index: -1;
          pointer-events: none;
        }
        #${idRef.current} > .datav-card-content {
          position: relative;
          z-index: 1;
        }
      `}</style>
      <div
        id={idRef.current}
        className={`datav-card ${className || ''}`}
        style={style}
        onClick={onClick}
        {...rest}
      >
        {title && (
          <div className="datav-card-title" style={{
            fontFamily: "'PingFang SC', 'Microsoft YaHei', sans-serif",
            fontSize: 18,
            padding: '10px 16px 6px',
            color: 'rgba(255,255,255,0.9)',
            letterSpacing: '0.05em',
          }}>
            {title}
          </div>
        )}
        <div className="datav-card-content" style={{
          flex: 1,
          padding: title ? '0 16px 10px' : '10px 16px',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
        }}>
          {children}
        </div>
      </div>
    </>
  )
}
