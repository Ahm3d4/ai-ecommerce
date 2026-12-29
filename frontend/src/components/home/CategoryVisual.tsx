import React, { useState } from 'react';

const keyboardRows = [
  ['ESC', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'BK'],
  ['TAB', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
  ['CAPS', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'ENTER'],
  ['SHIFT', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '/', 'SHIFT', '←', '↓', '→']
];
const idleKeyboardKeys = new Set(['W', 'A', 'S', 'D', '←', '↓', '→']);
const CategoryVisual = ({ category }: { category: string }) => {
  const [pointer, setPointer] = useState({ x: 50, y: 50 });
  const [isPointerOver, setIsPointerOver] = useState(false);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setPointer({
      x: ((event.clientX - bounds.left) / bounds.width) * 100,
      y: ((event.clientY - bounds.top) / bounds.height) * 100
    });
  };

  const isPeripheral = category === 'Peripherals';
  const isDevices = category === 'Devices';
  const isGaming = category === 'Gaming';
  const isAudio = category === 'Audio';
  const isPcComponents = category === 'PC Components';
  const isComponents = category === 'Components';
  const isGpuHovered = isPcComponents && isPointerOver;
  const isNetworking = category === 'Networking';
  const isAccessories = category === 'Accessories';
  const isWorkspace = category === 'Workspace';
  const isPower = category === 'Power';
  const controllerLit = (x: number, y: number, radius = 20) => {
    const controllerX = (pointer.x / 100) * 300;
    const controllerY = (pointer.y / 100) * 170;
    return isPointerOver && Math.hypot(controllerX - x, controllerY - y) < radius;
  };

  return (
    <div
      className="category-visual"
      onPointerEnter={() => setIsPointerOver(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        setIsPointerOver(false);
        setPointer({ x: 50, y: 50 });
      }}
      style={{
        position: 'relative',
        height: '145px',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 15%, #26354d 0%, #121923 48%, #080b11 100%)'
      }}
    >
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at ${pointer.x}% ${pointer.y}%, rgba(84, 220, 255, 0.34), transparent 34%)`, transition: 'background 0.12s ease' }} />
      {isDevices ? (
        <svg
          aria-label="Interactive desktop gaming PC tower"
          viewBox="0 0 300 150"
          role="img"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(82%, 250px)',
            height: '132px',
            overflow: 'visible',
            transform: `translate(-50%, -50%) perspective(520px) rotateX(${(50 - pointer.y) / 12}deg) rotateY(${(pointer.x - 50) / 10}deg) rotateZ(${(pointer.x - 50) / 70}deg) scale(${isPointerOver ? 1.04 : 1})`,
            transformStyle: 'preserve-3d',
            transition: 'transform 0.12s ease'
          }}
        >
          <defs>
            <linearGradient id="desktopTowerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#263846" />
              <stop offset="48%" stopColor="#101b25" />
              <stop offset="100%" stopColor="#070b11" />
            </linearGradient>
            <linearGradient id="desktopGlassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.2" />
              <stop offset="45%" stopColor="#0b1b28" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#02070c" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="desktopRgbGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="50%" stopColor="#00f0ff" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
            <filter id="desktopNeonGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <ellipse cx="151" cy="137" rx="94" ry="6" fill="#02060a" opacity="0.72" />
          <path d="M72 18 H222 L244 29 V126 H58 V29 Z" fill="url(#desktopTowerGrad)" stroke={isPointerOver ? '#38bdf8' : '#334b5b'} strokeWidth="1.4" />
          <path d="M72 18 L94 9 H239 L222 18 Z" fill="#263b49" stroke={isPointerOver ? '#67e8f9' : '#3b5565'} strokeWidth="1" />
          <path d="M222 18 L239 9 V116 L244 126 H222 Z" fill="#070d14" stroke={isPointerOver ? '#38bdf8' : '#29495a'} strokeWidth="1" />
          <path d="M58 126 H244 L239 132 H64 Z" fill="#05090e" stroke="#29495a" strokeWidth="1" />
          <path d="M78 25 H211 L232 34 V119 H78 Z" fill="url(#desktopGlassGrad)" stroke={isPointerOver ? '#67e8f9' : '#3b5565'} strokeWidth="1" />
          <path d="M211 25 L232 34 V119 L211 115 Z" fill="#071019" fillOpacity="0.86" stroke={isPointerOver ? '#38bdf8' : '#29495a'} strokeWidth="1" />
          <path d="M232 34 L239 30 V116 L232 119 Z" fill="#02070c" stroke="#29495a" strokeWidth="0.8" />
          <path d="M214 31 L228 37 M214 43 L228 49 M214 55 L228 61 M214 67 L228 73 M214 79 L228 85 M214 91 L228 97 M214 103 L228 109" stroke="#396477" strokeWidth="0.8" opacity="0.8" />
          <path d="M60 30 L72 25 V119 L60 126 Z" fill="#0a1119" stroke="#2b4555" strokeWidth="1" />
          <rect x="77" y="29" width="3" height="86" fill="url(#desktopRgbGrad)" style={{ filter: isPointerOver ? 'drop-shadow(0 0 5px #00f0ff)' : 'none' }} />
          <rect x="93" y="27" width="105" height="3" rx="1.5" fill="url(#desktopRgbGrad)" style={{ filter: isPointerOver ? 'drop-shadow(0 0 5px #00f0ff)' : 'none' }} />
          <path d="M83 31 L204 28 L225 37 L84 42 Z" fill="#bff8ff" fillOpacity={isPointerOver ? 0.16 : 0.07} style={{ transition: 'fill-opacity 0.2s ease' }} />
          <path d="M84 42 V113 M84 42 L225 37" fill="none" stroke="#d8fbff" strokeOpacity={isPointerOver ? 0.38 : 0.16} strokeWidth="0.8" />

          <g aria-label="Desktop PC internal components">
            <circle cx="101" cy="64" r="16" fill="#071018" stroke={isPointerOver ? '#4ba6c5' : '#365465'} strokeWidth="1" />
            <circle cx="101" cy="64" r="12" fill="none" stroke="#29495a" strokeWidth="1" />
            <g transform="rotate(0 101 64)">
              {isPointerOver && <animateTransform attributeName="transform" type="rotate" from="0 101 64" to="360 101 64" dur="1s" repeatCount="indefinite" />}
              {[0, 90, 180, 270].map((angle) => (
                <path key={`rear-fan-blade-${angle}`} d="M101 64 Q108 58 111 64" fill="none" stroke={isPointerOver ? '#a9f2ff' : '#66899a'} strokeWidth="1.6" transform={`rotate(${angle} 101 64)`} />
              ))}
              <circle cx="101" cy="64" r="2.5" fill={isPointerOver ? '#00f0ff' : '#315467'} />
            </g>
            <rect x="118" y="39" width="57" height="5" rx="2" fill="#1e475c" stroke="#69c9e8" strokeWidth="0.6" />
            <path d="M121 42 H172" stroke="#8edcf5" strokeWidth="1" strokeDasharray="3 2" />
            <rect x="113" y="48" width="49" height="25" rx="2" fill="#0a141d" stroke="#3f687c" />
            <rect x="119" y="53" width="37" height="14" rx="1.5" fill="#172f3e" stroke="#8edcf5" strokeWidth="0.7" />
            <text x="137" y="62" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#c8f6ff">CPU</text>
            <path d="M119 68 C107 70 107 76 118 80" fill="none" stroke="#536b7b" strokeWidth="1.5" />
            <path d="M156 68 C166 72 166 77 158 81" fill="none" stroke="#536b7b" strokeWidth="1.5" />

            <rect x="119" y="83" width="65" height="14" rx="2" fill="#172633" stroke="#4e7f94" />
            <path d="M126 87 H178 M126 91 H178" stroke="#8edcf5" strokeWidth="0.7" opacity="0.8" />
            <rect x="123" y="96" width="57" height="4" rx="1" fill="#263f4f" stroke="#8edcf5" strokeWidth="0.5" />
            <text x="151" y="107" textAnchor="middle" fontSize="4.5" fill="#a9f2ff">GPU // PCIe</text>

            {[0, 1, 2].map((index) => (
              <g key={`ram-stick-${index}`}>
                <rect x={166 + index * 5} y="47" width="3.5" height="26" rx="0.8" fill="#263e4d" stroke="#8edcf5" strokeWidth="0.5" />
                <rect x={166 + index * 5} y="48" width="3.5" height="2" fill={isPointerOver ? '#00f0ff' : '#38bdf8'} />
              </g>
            ))}
          </g>

          {[55, 82, 109].map((cy) => (
            <g key={`tower-fan-${cy}`}>
              <ellipse cx="220" cy={cy} rx="8" ry="11" fill="#071018" stroke={isPointerOver ? '#4ba6c5' : '#365465'} strokeWidth="1" />
              <ellipse cx="220" cy={cy} rx="6" ry="9" fill="none" stroke="#29495a" strokeWidth="0.8" />
              <g transform={`rotate(0 220 ${cy})`}>
                {isPointerOver && (
                  <animateTransform attributeName="transform" type="rotate" from={`0 220 ${cy}`} to={`360 220 ${cy}`} dur="1s" repeatCount="indefinite" />
                )}
                {[0, 90, 180, 270].map((angle) => (
                  <path key={`tower-blade-${cy}-${angle}`} d={`M220 ${cy} Q226 ${cy - 5} 227 ${cy}`} fill="none" stroke={isPointerOver ? '#a9f2ff' : '#66899a'} strokeWidth="1.4" transform={`rotate(${angle} 220 ${cy})`} />
                ))}
                <circle cx="220" cy={cy} r="2" fill={isPointerOver ? '#00f0ff' : '#315467'} />
              </g>
            </g>
          ))}

          <rect x="91" y="116" width="129" height="4" rx="2" fill="#0b1118" stroke="#29495a" />
          <path d="M98 118 H151 M158 118 H211" stroke="#e0a83a" strokeWidth="1.2" strokeDasharray="3 2" />
          <path d="M73 126 V132 M226 126 V132" stroke="#030609" strokeWidth="4" strokeLinecap="round" />
          <text x="151" y="137" textAnchor="middle" fontSize="6" fontWeight="800" fill={isPointerOver ? '#67e8f9' : '#94a3b8'} letterSpacing="0.13em">
            {isPointerOver ? 'DESKTOP ONLINE // RGB + AIRFLOW ACTIVE' : 'DESKTOP PC // GLASS TOWER // HIGH AIRFLOW'}
          </text>
        </svg>
      ) : isPeripheral ? (
        <div
          aria-label="Interactive keyboard preview"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            display: 'grid',
            gap: '3px',
            width: 'min(78%, 260px)',
            padding: '8px',
            border: '1px solid rgba(155, 230, 255, 0.55)',
            borderRadius: '7px',
            background: 'rgba(8, 15, 25, 0.92)',
            boxShadow: '0 0 20px rgba(73, 201, 255, 0.25)',
            transform: `translate(-50%, -50%) rotateZ(${(pointer.x - 50) / 28}deg)`,
            transformOrigin: 'center',
            transition: 'transform 0.12s ease'
          }}
        >
          {keyboardRows.map((row, rowIndex) => (
            <div key={rowIndex} style={{ display: 'grid', gridTemplateColumns: 'repeat(14, 1fr)', gap: '3px' }}>
              {row.map((label, keyIndex) => {
                const keyX = 8 + (keyIndex / 13) * 84;
                const keyY = 30 + rowIndex * 17;
                const distance = Math.hypot(pointer.x - keyX, pointer.y - keyY);
                const lit = isPointerOver ? distance < 25 : idleKeyboardKeys.has(label);

                return (
                  <span
                    key={`${rowIndex}-${keyIndex}`}
                    style={{
                      height: '9px',
                      borderRadius: '2px',
                      background: lit ? '#a9f2ff' : '#34495a',
                      boxShadow: lit ? '0 0 8px #68e5ff' : 'none',
                      transition: 'background 0.12s ease, box-shadow 0.12s ease'
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      ) : isGaming ? (
        <svg
          aria-label="Interactive PS4 gaming controller preview"
          viewBox="0 0 300 170"
          role="img"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(84%, 260px)',
            height: '136px',
            overflow: 'visible',
            transform: `translate(-50%, -50%) rotateZ(${(pointer.x - 50) / 45}deg)`,
            transition: 'transform 0.12s ease'
          }}
        >
          <defs>
            <linearGradient id="ps4LightbarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.8" />
              <stop offset="25%" stopColor="#00f0ff" />
              <stop offset="50%" stopColor="#70e2ff" />
              <stop offset="75%" stopColor="#00f0ff" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.8" />
            </linearGradient>

            <linearGradient id="ps4ShellGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#141c27" />
              <stop offset="45%" stopColor="#0c121b" />
              <stop offset="100%" stopColor="#06090e" />
            </linearGradient>

            <linearGradient id="ps4TouchpadGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#17222f" />
              <stop offset="100%" stopColor="#0f1620" />
            </linearGradient>

            <radialGradient id="stickWellGrad" cx="50%" cy="50%" r="50%">
              <stop offset="60%" stopColor="#05080c" />
              <stop offset="100%" stopColor="#172330" />
            </radialGradient>

            <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* L2 / R2 Triggers */}
          <path d="M64 26 C66 17 76 15 86 16 C90 17 92 21 91 26 Z" fill="#090e15" stroke="#334b61" strokeWidth="1.2" />
          <path d="M209 26 C208 21 210 17 214 16 C224 15 234 17 236 26 Z" fill="#090e15" stroke="#334b61" strokeWidth="1.2" />

          {/* L1 / R1 Bumpers */}
          <path d="M58 31 C63 26 84 25 93 29 C95 33 90 36 86 36 C74 36 64 35 58 31 Z" fill="#131c26" stroke="#48657d" strokeWidth="1" />
          <path d="M242 31 C237 26 216 25 207 29 C205 33 210 36 214 36 C226 36 236 35 242 31 Z" fill="#131c26" stroke="#48657d" strokeWidth="1" />

          {/* DualShock 4 Iconic Outer Body Shell */}
          <path
            d="M150 30
               L122 30
               C110 30 100 28 92 28
               C78 28 65 33 56 42
               C44 54 36 74 32 100
               C28 122 30 146 36 158
               C41 166 52 168 62 162
               C73 154 84 133 93 114
               C98 124 110 132 126 130
               C136 128 144 122 150 122
               C156 122 164 128 174 130
               C190 132 202 124 207 114
               C216 133 227 154 238 162
               C248 168 259 166 264 158
               C270 146 272 122 268 100
               C264 74 256 54 244 42
               C235 33 222 28 208 28
               C200 28 190 30 178 30
               Z"
            fill="url(#ps4ShellGrad)"
            stroke="#30465a"
            strokeWidth="1"
            strokeLinejoin="round"
          />

          {/* Top Light Bar (DualShock 4 Signature Glowing Bar) */}
          <path
            d="M125 30 L175 30 C173 34 163 35 150 35 C137 35 127 34 125 30 Z"
            fill="url(#ps4LightbarGrad)"
            filter="url(#neonGlow)"
            opacity={controllerLit(150, 32, 40) ? 1 : 0.85}
          />

          {/* DualShock 4 Center Touchpad */}
          <g>
            <path
              d="M116 38 C116 36 118 35 121 35 H179 C182 35 184 36 184 38 L181 72 C181 74 179 75 176 75 H124 C121 75 119 74 119 72 Z"
              fill="url(#ps4TouchpadGrad)"
              stroke={controllerLit(150, 55, 30) ? '#54dcff' : '#2d4256'}
              strokeWidth="1.2"
              style={{ transition: 'stroke 0.15s ease' }}
            />
            {/* Touchpad Light Bar Slit */}
            <rect
              x="135"
              y="38"
              width="30"
              height="2"
              rx="1"
              fill="#00f0ff"
              filter="url(#neonGlow)"
              opacity={controllerLit(150, 55, 30) ? 1 : 0.75}
            />
          </g>

          {/* SHARE & OPTIONS Buttons */}
          <g>
            <rect x="99" y="44" width="6" height="14" rx="3" transform="rotate(-12 102 51)" fill="#111a24" stroke="#364e65" strokeWidth="1" />
            <text x="100" y="41" textAnchor="middle" fontSize="5" fontWeight="700" fill="#627d94" letterSpacing="0.05em">SHARE</text>
          </g>
          <g>
            <rect x="195" y="44" width="6" height="14" rx="3" transform="rotate(12 198 51)" fill="#111a24" stroke="#364e65" strokeWidth="1" />
            <text x="200" y="41" textAnchor="middle" fontSize="5" fontWeight="700" fill="#627d94" letterSpacing="0.05em">OPTIONS</text>
          </g>

          {/* PS4 D-PAD (Left Side, centered at X=72, Y=68) */}
          <g>
            <circle cx="72" cy="68" r="24" fill="#070c12" stroke="#1c2c3d" strokeWidth="1.2" />

            {/* Up Directional Button */}
            <path
              d="M68 47 H76 C78 47 79 48 79 50 V60 H65 V50 C65 48 66 47 68 47 Z"
              fill={controllerLit(72, 53, 14) ? '#1a2e42' : '#131d28'}
              stroke={controllerLit(72, 53, 14) ? '#54dcff' : '#3a5166'}
              strokeWidth="1"
            />
            <path d="M72 51 L75 55 H69 Z" fill={controllerLit(72, 53, 14) ? '#00f0ff' : '#52b5db'} />

            {/* Down Directional Button */}
            <path
              d="M65 76 H79 V86 C79 88 78 89 76 89 H68 C66 89 65 88 65 86 Z"
              fill={controllerLit(72, 81, 14) ? '#1a2e42' : '#131d28'}
              stroke={controllerLit(72, 81, 14) ? '#54dcff' : '#3a5166'}
              strokeWidth="1"
            />
            <path d="M72 85 L69 81 H75 Z" fill={controllerLit(72, 81, 14) ? '#00f0ff' : '#52b5db'} />

            {/* Left Directional Button */}
            <path
              d="M51 64 H61 V72 H51 C49 72 48 71 48 69 V67 C48 65 49 64 51 64 Z"
              fill={controllerLit(56, 68, 14) ? '#1a2e42' : '#131d28'}
              stroke={controllerLit(56, 68, 14) ? '#54dcff' : '#3a5166'}
              strokeWidth="1"
            />
            <path d="M55 68 L59 65 V71 Z" fill={controllerLit(56, 68, 14) ? '#00f0ff' : '#52b5db'} />

            {/* Right Directional Button */}
            <path
              d="M83 64 H93 C95 64 96 65 96 67 V69 C96 71 95 72 93 72 H83 Z"
              fill={controllerLit(88, 68, 14) ? '#1a2e42' : '#131d28'}
              stroke={controllerLit(88, 68, 14) ? '#54dcff' : '#3a5166'}
              strokeWidth="1"
            />
            <path d="M89 68 L85 65 V71 Z" fill={controllerLit(88, 68, 14) ? '#00f0ff' : '#52b5db'} />

            {/* Center Pivot Recess */}
            <circle cx="72" cy="68" r="6" fill="#090e15" stroke="#1a2736" strokeWidth="1" />
          </g>

          {/* PS4 ACTION BUTTONS (Right Side, centered at X=228, Y=68) */}
          <g>
            <circle cx="228" cy="68" r="24" fill="#070c12" stroke="#1c2c3d" strokeWidth="1.2" />

            {/* Triangle (Green △) */}
            {(() => {
              const lit = controllerLit(228, 51, 14);
              return (
                <g>
                  <circle cx="228" cy="51" r="7.5" fill={lit ? '#102e22' : '#131d28'} stroke={lit ? '#2ed573' : '#3a5166'} strokeWidth="1" />
                  <path d="M228 47 L232.5 54 H223.5 Z" fill="none" stroke="#2ed573" strokeWidth="1.6" strokeLinejoin="round" style={{ filter: lit ? 'drop-shadow(0 0 4px #2ed573)' : 'none' }} />
                </g>
              );
            })()}

            {/* Circle (Red ○) */}
            {(() => {
              const lit = controllerLit(245, 68, 14);
              return (
                <g>
                  <circle cx="245" cy="68" r="7.5" fill={lit ? '#2e1216' : '#131d28'} stroke={lit ? '#ff4757' : '#3a5166'} strokeWidth="1" />
                  <circle cx="245" cy="68" r="3.8" fill="none" stroke="#ff4757" strokeWidth="1.6" style={{ filter: lit ? 'drop-shadow(0 0 4px #ff4757)' : 'none' }} />
                </g>
              );
            })()}

            {/* Cross (Blue ✕) */}
            {(() => {
              const lit = controllerLit(228, 85, 14);
              return (
                <g>
                  <circle cx="228" cy="85" r="7.5" fill={lit ? '#0f2438' : '#131d28'} stroke={lit ? '#00d2ff' : '#3a5166'} strokeWidth="1" />
                  <line x1="225" y1="82" x2="231" y2="88" stroke="#00d2ff" strokeWidth="1.6" strokeLinecap="round" style={{ filter: lit ? 'drop-shadow(0 0 4px #00d2ff)' : 'none' }} />
                  <line x1="231" y1="82" x2="225" y2="88" stroke="#00d2ff" strokeWidth="1.6" strokeLinecap="round" style={{ filter: lit ? 'drop-shadow(0 0 4px #00d2ff)' : 'none' }} />
                </g>
              );
            })()}

            {/* Square (Pink □) */}
            {(() => {
              const lit = controllerLit(211, 68, 14);
              return (
                <g>
                  <circle cx="211" cy="68" r="7.5" fill={lit ? '#2e1220' : '#131d28'} stroke={lit ? '#ff6b81' : '#3a5166'} strokeWidth="1" />
                  <rect x="207.5" y="64.5" width="7" height="7" rx="1" fill="none" stroke="#ff6b81" strokeWidth="1.6" style={{ filter: lit ? 'drop-shadow(0 0 4px #ff6b81)' : 'none' }} />
                </g>
              );
            })()}
          </g>

          {/* Speaker Grille */}
          <g fill="#2d4256">
            <circle cx="147" cy="80" r="0.9" />
            <circle cx="150" cy="80" r="0.9" />
            <circle cx="153" cy="80" r="0.9" />
            <circle cx="145.5" cy="83" r="0.9" />
            <circle cx="148.5" cy="83" r="0.9" />
            <circle cx="151.5" cy="83" r="0.9" />
            <circle cx="154.5" cy="83" r="0.9" />
            <circle cx="147" cy="86" r="0.9" />
            <circle cx="150" cy="86" r="0.9" />
            <circle cx="153" cy="86" r="0.9" />
          </g>

          {/* PS Home Button */}
          {(() => {
            const lit = controllerLit(150, 98, 14);
            return (
              <g>
                <circle cx="150" cy="98" r="7" fill={lit ? '#132333' : '#0d1520'} stroke={lit ? '#54dcff' : '#384f66'} strokeWidth="1.2" />
                <path
                  d="M149 93 V101 M149 94.5 C151 94.5 152 95.5 152 96.5 C152 97.5 151 98.2 149 98.2"
                  fill="none"
                  stroke={lit ? '#a9f2ff' : '#658ba8'}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <path
                  d="M147.5 100.5 C148.5 101.8 151.5 101.8 152.5 100.5"
                  fill="none"
                  stroke={lit ? '#a9f2ff' : '#658ba8'}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </g>
            );
          })()}

          {/* Symmetrical Dual Analog Sticks */}
          {/* Left Analog Stick */}
          {(() => {
            const lit = controllerLit(112, 104, 20);
            return (
              <g>
                <circle cx="112" cy="104" r="18" fill="url(#stickWellGrad)" stroke="#1a2938" strokeWidth="1.5" />
                <circle cx="112" cy="104" r="13" fill="#141d27" stroke={lit ? '#54dcff' : '#3a536b'} strokeWidth="1.3" />
                <line x1="112" y1="92" x2="112" y2="94" stroke="#4d7091" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="112" y1="114" x2="112" y2="116" stroke="#4d7091" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="100" y1="104" x2="102" y2="104" stroke="#4d7091" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="122" y1="104" x2="124" y2="104" stroke="#4d7091" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="112" cy="104" r="8" fill={lit ? '#0284c7' : '#090f16'} stroke={lit ? '#54dcff' : '#253748'} strokeWidth="1" style={{ filter: lit ? 'drop-shadow(0 0 5px #00f0ff)' : 'none' }} />
                <circle cx="112" cy="104" r="3.5" fill={lit ? '#70e2ff' : '#172330'} />
              </g>
            );
          })()}

          {/* Right Analog Stick */}
          {(() => {
            const lit = controllerLit(188, 104, 20);
            return (
              <g>
                <circle cx="188" cy="104" r="18" fill="url(#stickWellGrad)" stroke="#1a2938" strokeWidth="1.5" />
                <circle cx="188" cy="104" r="13" fill="#141d27" stroke={lit ? '#54dcff' : '#3a536b'} strokeWidth="1.3" />
                <line x1="188" y1="92" x2="188" y2="94" stroke="#4d7091" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="188" y1="114" x2="188" y2="116" stroke="#4d7091" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="176" y1="104" x2="178" y2="104" stroke="#4d7091" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="198" y1="104" x2="200" y2="104" stroke="#4d7091" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="188" cy="104" r="8" fill={lit ? '#0284c7' : '#090f16'} stroke={lit ? '#54dcff' : '#253748'} strokeWidth="1" style={{ filter: lit ? 'drop-shadow(0 0 5px #00f0ff)' : 'none' }} />
                <circle cx="188" cy="104" r="3.5" fill={lit ? '#70e2ff' : '#172330'} />
              </g>
            );
          })()}

          {/* Bottom EXT & 3.5mm Headphone Jack Notch */}
          <rect x="145" y="119" width="10" height="3.5" rx="1.5" fill="#070b10" stroke="#1d2d3e" strokeWidth="0.8" />
        </svg>
      ) : isAudio ? (
        <svg
          aria-label="Interactive audiophile studio headset preview"
          viewBox="0 0 300 150"
          role="img"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(86%, 260px)',
            height: '130px',
            overflow: 'visible',
            transform: `translate(-50%, -50%) rotateZ(${(pointer.x - 50) / 45}deg)`,
            transition: 'transform 0.12s ease'
          }}
        >
          <defs>
            <linearGradient id="audioGlowGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#00f0ff" />
              <stop offset="60%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
            <linearGradient id="headbandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="50%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
          </defs>

          {/* Sound Wave Ripple Pulses */}
          <path d="M46 65 Q25 90 46 115" fill="none" stroke="#00f0ff" strokeWidth="1.8" strokeLinecap="round" opacity={isPointerOver ? 0.85 : 0.2} style={{ filter: isPointerOver ? 'drop-shadow(0 0 4px #00f0ff)' : 'none', transition: 'all 0.2s ease' }} />
          <path d="M35 55 Q8 90 35 125" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" opacity={isPointerOver ? 0.6 : 0.1} style={{ filter: isPointerOver ? 'drop-shadow(0 0 4px #38bdf8)' : 'none', transition: 'all 0.2s ease' }} />
          <path d="M254 65 Q275 90 254 115" fill="none" stroke="#00f0ff" strokeWidth="1.8" strokeLinecap="round" opacity={isPointerOver ? 0.85 : 0.2} style={{ filter: isPointerOver ? 'drop-shadow(0 0 4px #00f0ff)' : 'none', transition: 'all 0.2s ease' }} />
          <path d="M265 55 Q292 90 265 125" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" opacity={isPointerOver ? 0.6 : 0.1} style={{ filter: isPointerOver ? 'drop-shadow(0 0 4px #38bdf8)' : 'none', transition: 'all 0.2s ease' }} />

          {/* Headband Steel Arch */}
          <path d="M68 85 C68 28 110 18 150 18 C190 18 232 28 232 85" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          {/* Ergonomic Headband Cushion */}
          <path d="M85 65 C88 28 116 22 150 22 C184 22 212 28 215 65" fill="none" stroke="url(#headbandGrad)" strokeWidth="8" strokeLinecap="round" />
          <path d="M102 38 C118 31 134 29 150 29 C166 29 182 31 198 38" fill="none" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" />

          {/* Left Earcup Fork Yoke */}
          <path d="M68 70 V88 C68 98 62 104 55 104" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="68" cy="72" r="3" fill="#94a3b8" />
          {/* Right Earcup Fork Yoke */}
          <path d="M232 70 V88 C232 98 238 104 245 104" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="232" cy="72" r="3" fill="#94a3b8" />

          {/* Left Over-Ear Cushion & Acoustic Shell */}
          <rect x="48" y="74" width="22" height="48" rx="10" fill="#090d14" stroke="#334155" strokeWidth="1.5" />
          <rect x="52" y="77" width="14" height="42" rx="7" fill="#0f172a" stroke={isPointerOver ? '#38bdf8' : '#1e293b'} strokeWidth="1.2" />
          <circle cx="59" cy="98" r="4" fill={isPointerOver ? '#00f0ff' : '#38bdf8'} opacity={isPointerOver ? 1 : 0.6} style={{ filter: isPointerOver ? 'drop-shadow(0 0 6px #00f0ff)' : 'none' }} />

          {/* Right Over-Ear Cushion & Acoustic Shell */}
          <rect x="230" y="74" width="22" height="48" rx="10" fill="#090d14" stroke="#334155" strokeWidth="1.5" />
          <rect x="234" y="77" width="14" height="42" rx="7" fill="#0f172a" stroke={isPointerOver ? '#38bdf8' : '#1e293b'} strokeWidth="1.2" />
          <circle cx="241" cy="98" r="4" fill={isPointerOver ? '#00f0ff' : '#38bdf8'} opacity={isPointerOver ? 1 : 0.6} style={{ filter: isPointerOver ? 'drop-shadow(0 0 6px #00f0ff)' : 'none' }} />

          {/* Studio Audio Spectrum / Equalizer */}
          <g transform="translate(100, 52)">
            {[
              { x: 0, minH: 14, maxH: 42, label: '32Hz' },
              { x: 12, minH: 22, maxH: 52, label: '64Hz' },
              { x: 24, minH: 34, maxH: 64, label: '125Hz' },
              { x: 36, minH: 26, maxH: 58, label: '500Hz' },
              { x: 48, minH: 44, maxH: 70, label: '1kHz' },
              { x: 60, minH: 30, maxH: 62, label: '2kHz' },
              { x: 72, minH: 38, maxH: 66, label: '4kHz' },
              { x: 84, minH: 20, maxH: 48, label: '8kHz' },
              { x: 96, minH: 12, maxH: 38, label: '16kHz' },
            ].map((bar, i) => {
              const barGlobalX = 100 + bar.x + 3;
              const dist = Math.abs((pointer.x / 100) * 300 - barGlobalX);
              const activeRatio = isPointerOver ? Math.max(0, 1 - dist / 50) : (i % 2 === 0 ? 0.4 : 0.7);
              const height = bar.minH + (bar.maxH - bar.minH) * activeRatio;
              const y = 72 - height;
              return (
                <g key={bar.label}>
                  <rect
                    x={bar.x}
                    y={y}
                    width="6"
                    height={height}
                    rx="3"
                    fill="url(#audioGlowGrad)"
                    opacity={0.3 + 0.7 * activeRatio}
                    style={{
                      filter: activeRatio > 0.4 ? 'drop-shadow(0 0 5px #00f0ff)' : 'none',
                      transition: 'height 0.1s ease, y 0.1s ease'
                    }}
                  />
                  <rect
                    x={bar.x}
                    y={y - 4}
                    width="6"
                    height="2"
                    rx="1"
                    fill="#e0f2fe"
                    opacity={activeRatio > 0.3 ? 1 : 0.4}
                  />
                </g>
              );
            })}
          </g>

          <line x1="94" y1="126" x2="206" y2="126" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
          <text x="150" y="137" textAnchor="middle" fontSize="6" fontWeight="700" fill="#7dd3fc" letterSpacing="0.14em">24-BIT // 96kHz HI-RES AUDIO</text>
        </svg>
      ) : isPcComponents ? (
        <svg
          aria-label="Interactive motherboard with CPU and powered components"
          viewBox="0 0 300 150"
          role="img"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(88%, 270px)',
            height: '132px',
            overflow: 'visible',
            transform: `translate(-50%, -50%) rotateZ(${(pointer.x - 50) / 50}deg)`,
            transition: 'transform 0.12s ease'
          }}
        >
          <defs>
            <linearGradient id="motherboardSurfaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#142331" />
              <stop offset="48%" stopColor="#0b1621" />
              <stop offset="100%" stopColor="#070b12" />
            </linearGradient>
            <linearGradient id="cpuMetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#dbeafe" />
              <stop offset="35%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#111827" />
            </linearGradient>
            <linearGradient id="gpuShroudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#263746" />
              <stop offset="45%" stopColor="#101923" />
              <stop offset="100%" stopColor="#070b11" />
            </linearGradient>
            <linearGradient id="ramHeatspreaderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#33495a" />
              <stop offset="50%" stopColor="#111d29" />
              <stop offset="100%" stopColor="#263b4b" />
            </linearGradient>
            <filter id="electricGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x="22" y="16" width="256" height="114" rx="8" fill="url(#motherboardSurfaceGrad)" stroke={isPointerOver ? '#38bdf8' : '#334155'} strokeWidth="1.4" />
          <path d="M32 38 H112 M188 38 H268 M32 112 H92 M208 112 H268" stroke="#1f526d" strokeWidth="1" opacity="0.85" />
          <path d="M32 49 H82 V62 H106 M194 49 H235 V68 H268 M32 96 H72 V83 H106 M194 96 H228 V78 H268" fill="none" stroke="#287da2" strokeWidth="1.4" opacity="0.9" />

          <g aria-label="CPU socket">
            <rect x="103" y="43" width="94" height="64" rx="4" fill="#090f16" stroke="#536b7b" strokeWidth="1.2" />
            <rect x="110" y="48" width="80" height="54" rx="3" fill="none" stroke="#253b4a" strokeWidth="2" strokeDasharray="2 2" />
            <rect x="116" y="52" width="68" height="46" rx="2.5" fill="url(#cpuMetalGrad)" stroke={isPointerOver ? '#a9f2ff' : '#91a5b4'} strokeWidth="1" />
            <path d="M121 57 H179 M121 93 H179 M125 56 V94 M175 56 V94" stroke="#dbeafe" strokeWidth="0.6" opacity="0.55" />
            <rect x="126" y="61" width="48" height="28" rx="1.5" fill="#172b3a" stroke="#8edcf5" strokeWidth="0.8" />
            <path d="M130 65 H170 M130 70 H170 M130 75 H170 M130 80 H170 M130 85 H170" stroke="#2f6681" strokeWidth="0.7" />
            <text x="150" y="77" textAnchor="middle" fontSize="7" fontWeight="800" fill="#c8f6ff">CPU</text>
            <text x="150" y="85" textAnchor="middle" fontSize="4" fill="#8edcf5" letterSpacing="0.1em">RYZEN // CORE</text>
          </g>

          <g fill="#e0a83a" opacity="0.9">
            {[0, 1, 2, 3, 4, 5, 6].map((index) => <rect key={`left-pin-${index}`} x="98" y={48 + index * 8} width="4" height="2" rx="0.5" />)}
            {[0, 1, 2, 3, 4, 5, 6].map((index) => <rect key={`right-pin-${index}`} x="198" y={48 + index * 8} width="4" height="2" rx="0.5" />)}
          </g>

          <g>
            <g aria-label="RAM memory module">
              <rect x="35" y="48" width="48" height="27" rx="2" fill="url(#ramHeatspreaderGrad)" stroke="#617d8f" />
              <path d="M40 54 H78 M40 60 H78 M40 66 H78" stroke="#8edcf5" strokeWidth="0.7" opacity="0.75" />
              <path d="M42 49 V74 M48 49 V74 M54 49 V74 M60 49 V74 M66 49 V74 M72 49 V74" stroke="#172631" strokeWidth="1" />
              <rect x="39" y="71" width="40" height="2" fill="#e0a83a" />
              <text x="59" y="57" textAnchor="middle" fontSize="5" fontWeight="800" fill="#c8f6ff">DDR5</text>
            </g>
            <g aria-label="GPU graphics card">
              <rect x="216" y="47" width="48" height="31" rx="3" fill="url(#gpuShroudGrad)" stroke={isGpuHovered ? '#a9f2ff' : '#617d8f'} />
              {[231, 249].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="62" r="9" fill="#081018" stroke={isGpuHovered ? '#8edcf5' : '#4d7183'} />
                  <g
                    transform={`rotate(0 ${cx} 62)`}
                  >
                    {isGpuHovered && (
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        from={`0 ${cx} 62`}
                        to={`360 ${cx} 62`}
                        dur="0.9s"
                        repeatCount="indefinite"
                      />
                    )}
                    {[0, 60, 120, 180, 240, 300].map((angle) => (
                      <path key={`gpu-${cx}-blade-${angle}`} d={`M${cx} 62 Q${cx + 5} 56 ${cx + 7} 61`} fill="none" stroke={isGpuHovered ? '#a9f2ff' : '#6a8b9d'} strokeWidth="1.3" transform={`rotate(${angle} ${cx} 62)`} />
                    ))}
                    <circle cx={cx} cy="62" r="2" fill={isGpuHovered ? '#00f0ff' : '#315467'} />
                  </g>
                </g>
              ))}
              <text x="240" y="74" textAnchor="middle" fontSize="4.5" fontWeight="800" fill="#c8f6ff">GPU</text>
            </g>
            <g aria-label="M.2 SSD">
              <rect x="35" y="85" width="52" height="16" rx="2" fill="#172633" stroke="#617d8f" />
              <rect x="41" y="89" width="12" height="8" rx="1" fill="#263f4f" stroke="#8edcf5" strokeWidth="0.6" />
              <rect x="57" y="89" width="12" height="8" rx="1" fill="#263f4f" stroke="#8edcf5" strokeWidth="0.6" />
              <path d="M72 88 V98 M78 88 V98" stroke="#e0a83a" strokeWidth="1" />
              <text x="61" y="95" textAnchor="middle" fontSize="4.5" fontWeight="800" fill="#c8f6ff">NVMe SSD</text>
            </g>
            <g aria-label="power supply">
              <rect x="214" y="84" width="52" height="21" rx="2" fill="#101a23" stroke="#617d8f" />
              <circle cx="226" cy="94.5" r="7" fill="#081018" stroke="#4d7183" />
              <circle cx="252" cy="94.5" r="7" fill="#081018" stroke="#4d7183" />
              {[226, 252].map((cx) => (
                <g key={`psu-fan-${cx}`}>
                  {[0, 90, 180, 270].map((angle) => (
                    <path key={`psu-blade-${cx}-${angle}`} d={`M${cx} 94.5 Q${cx + 4} 90 ${cx + 5} 94.5`} fill="none" stroke="#6a8b9d" strokeWidth="1" transform={`rotate(${angle} ${cx} 94.5)`} />
                  ))}
                  <circle cx={cx} cy="94.5" r="1.5" fill="#8edcf5" />
                </g>
              ))}
              <path d="M238 89 H259 M238 94 H259 M238 99 H259" stroke="#8edcf5" strokeWidth="1" opacity="0.7" />
              <text x="249" y="103" textAnchor="middle" fontSize="4.5" fontWeight="800" fill="#c8f6ff">850W PSU</text>
            </g>
          </g>

          <g fill="none" stroke={isPointerOver ? '#22d3ee' : '#2563eb'} strokeWidth="1.6" strokeLinecap="round">
            <path d="M112 60 H80 V62" />
            <path d="M188 60 H218 V62" />
            <path d="M112 90 H80 V95" />
            <path d="M188 90 H218 V95" />
          </g>

          {isPointerOver && (
            <g fill="none" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" filter="url(#electricGlow)">
              {[
                'M112 60 H80 V62',
                'M188 60 H218 V62',
                'M112 90 H80 V95',
                'M188 90 H218 V95'
              ].map((path) => (
                <path key={path} d={path} strokeDasharray="5 20" style={{ animation: 'powerPulse 0.9s linear infinite' }} />
              ))}
            </g>
          )}

          <text x="150" y="122" textAnchor="middle" fontSize="6" fontWeight="800" fill={isPointerOver ? '#67e8f9' : '#94a3b8'} letterSpacing="0.12em">
            {isPointerOver ? 'POWER FLOW // CPU → BOARD → COMPONENTS' : 'MOTHERBOARD // CPU SOCKET // SYSTEM BUS'}
          </text>
        </svg>
      ) : isComponents ? (
        <svg
          aria-label="Interactive flagship GPU graphics card and processor preview"
          viewBox="0 0 300 150"
          role="img"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(86%, 260px)',
            height: '130px',
            overflow: 'visible',
            transform: `translate(-50%, -50%) rotateZ(${(pointer.x - 50) / 45}deg)`,
            transition: 'transform 0.12s ease'
          }}
        >
          <defs>
            <linearGradient id="gpuChassisGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#090d16" />
            </linearGradient>
            <linearGradient id="rgbBarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="35%" stopColor="#0ea5e9" />
              <stop offset="70%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#00f0ff" />
            </linearGradient>
            <linearGradient id="heatpipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>

          {/* Copper Heatpipe Loops */}
          <path d="M75 32 C75 22 105 22 105 32 M125 32 C125 20 175 20 175 32 M195 32 C195 22 225 22 225 32" fill="none" stroke="url(#heatpipeGrad)" strokeWidth="3.5" strokeLinecap="round" />

          {/* Main Die-Cast GPU Armored Shroud */}
          <path
            d="M38 34 H262 C266 34 269 37 269 41 V112 C269 116 266 119 262 119 H38 C34 119 31 116 31 112 V41 C31 37 34 34 38 34 Z"
            fill="url(#gpuChassisGrad)"
            stroke={isPointerOver ? '#38bdf8' : '#334155'}
            strokeWidth="1.3"
            style={{ transition: 'stroke 0.2s ease' }}
          />

          {/* Top RGB Armor Lightstrip */}
          <rect x="42" y="37" width="216" height="3" rx="1.5" fill="url(#rgbBarGrad)" style={{ filter: isPointerOver ? 'drop-shadow(0 0 5px #00f0ff)' : 'none' }} />

          <path d="M36 78 L45 70 V86 Z M264 78 L255 70 V86 Z" fill="#1e293b" />
          <line x1="112" y1="44" x2="112" y2="108" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="188" y1="44" x2="188" y2="108" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />

          {/* Triple High-Airflow Cooling Fans */}
          {[
            { cx: 76, name: 'fan1' },
            { cx: 150, name: 'fan2' },
            { cx: 224, name: 'fan3' }
          ].map(({ cx }, idx) => {
            const rot = isPointerOver ? (pointer.x * 3.6 + idx * 45) : (idx * 30);
            return (
              <g key={cx}>
                <circle cx={cx} cy="76" r="28" fill="#070b12" stroke="#1e293b" strokeWidth="1.5" />
                <path d={`M${cx - 24} 64 H${cx + 24} M${cx - 26} 70 H${cx + 26} M${cx - 27} 76 H${cx + 27} M${cx - 26} 82 H${cx + 26} M${cx - 24} 88 H${cx + 24}`} stroke="#1e293b" strokeWidth="0.8" />
                <circle cx={cx} cy="76" r="26" fill="none" stroke={isPointerOver ? '#38bdf8' : '#334155'} strokeWidth="1" opacity={0.6} />

                <g transform={`rotate(${rot} ${cx} 76)`} style={{ transition: 'transform 0.1s linear' }}>
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                    <path
                      key={angle}
                      d={`M${cx} 76 Q${cx + 12} ${76 - 8} ${cx + 20} ${76 - 2}`}
                      transform={`rotate(${angle} ${cx} 76)`}
                      fill="none"
                      stroke={isPointerOver ? '#7dd3fc' : '#475569'}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  ))}
                  <circle cx={cx} cy="76" r="8" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
                  <circle cx={cx} cy="76" r="3.5" fill={isPointerOver ? '#00f0ff' : '#38bdf8'} style={{ filter: isPointerOver ? 'drop-shadow(0 0 4px #00f0ff)' : 'none' }} />
                </g>
              </g>
            );
          })}

          {/* Bottom PCI-Express x16 Gold Fingers Slot with Notch */}
          <rect x="70" y="119" width="160" height="9" rx="1" fill="#0b0f17" stroke="#334155" strokeWidth="0.8" />
          <path d="M74 121 H122 M128 121 H226" stroke="#fbbf24" strokeWidth="3" strokeDasharray="2.5 1.5" />

          <text x="150" y="139" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#94a3b8" letterSpacing="0.16em">
            RTX 4090 // 24GB GDDR6X // 450W
          </text>
        </svg>
      ) : isNetworking ? (
        <svg
          aria-label="Interactive Wi-Fi 7 gaming router and wireless radar preview"
          viewBox="0 0 300 150"
          role="img"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(86%, 260px)',
            height: '130px',
            overflow: 'visible',
            transform: `translate(-50%, -50%) rotateZ(${(pointer.x - 50) / 45}deg)`,
            transition: 'transform 0.12s ease'
          }}
        >
          <defs>
            <linearGradient id="routerChassis" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="60%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#070a10" />
            </linearGradient>
          </defs>

          {/* Radiating Wi-Fi 7 Spherical Wave Ripples */}
          {[
            { d: 'M115 48 Q150 28 185 48', op: 0.9, w: 2 },
            { d: 'M95 36 Q150 12 205 36', op: 0.7, w: 1.8 },
            { d: 'M75 24 Q150 -4 225 24', op: 0.45, w: 1.5 },
          ].map((wave, idx) => (
            <path
              key={idx}
              d={wave.d}
              fill="none"
              stroke="#00f0ff"
              strokeWidth={wave.w}
              strokeLinecap="round"
              opacity={isPointerOver ? wave.op : wave.op * 0.25}
              style={{
                filter: isPointerOver ? 'drop-shadow(0 0 5px #00f0ff)' : 'none',
                transition: 'opacity 0.2s ease'
              }}
            />
          ))}

          {/* 4 External High-Gain Beamforming Antennas */}
          <g transform="rotate(-18 58 88)">
            <path d="M56 22 L60 88 H54 L52 22 Z" fill="#1e293b" stroke="#334155" strokeWidth="1" />
            <circle cx="56" cy="22" r="3" fill={isPointerOver ? '#00f0ff' : '#0284c7'} style={{ filter: isPointerOver ? 'drop-shadow(0 0 5px #00f0ff)' : 'none' }} />
          </g>

          <g>
            <path d="M102 24 L106 82 H100 L98 24 Z" fill="#1e293b" stroke="#334155" strokeWidth="1" />
            <circle cx="102" cy="24" r="3" fill={isPointerOver ? '#00f0ff' : '#0284c7'} style={{ filter: isPointerOver ? 'drop-shadow(0 0 5px #00f0ff)' : 'none' }} />
          </g>

          <g>
            <path d="M198 24 L202 82 H196 L194 24 Z" fill="#1e293b" stroke="#334155" strokeWidth="1" />
            <circle cx="198" cy="24" r="3" fill={isPointerOver ? '#00f0ff' : '#0284c7'} style={{ filter: isPointerOver ? 'drop-shadow(0 0 5px #00f0ff)' : 'none' }} />
          </g>

          <g transform="rotate(18 242 88)">
            <path d="M244 22 L248 88 H242 L240 22 Z" fill="#1e293b" stroke="#334155" strokeWidth="1" />
            <circle cx="244" cy="22" r="3" fill={isPointerOver ? '#00f0ff' : '#0284c7'} style={{ filter: isPointerOver ? 'drop-shadow(0 0 5px #00f0ff)' : 'none' }} />
          </g>

          {/* Stealth Angular Router Chassis */}
          <path
            d="M52 108 L72 74 H228 L248 108 L220 120 H80 Z"
            fill="url(#routerChassis)"
            stroke={isPointerOver ? '#38bdf8' : '#334155'}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />

          <path d="M85 80 L95 104 M115 80 L125 104 M175 104 L185 80 M205 104 L215 80" stroke="#1e293b" strokeWidth="1.2" />

          {/* Central V-Groove Status Crest */}
          <path d="M135 78 L150 94 L165 78" fill="none" stroke="#00f0ff" strokeWidth="1.8" strokeLinecap="round" opacity={isPointerOver ? 1 : 0.6} style={{ filter: isPointerOver ? 'drop-shadow(0 0 6px #00f0ff)' : 'none' }} />

          {/* Front Gigabit LED Activity Bar */}
          <g transform="translate(95, 110)">
            {['PWR', 'WAN', '2.4G', '5G', '6G', 'LAN1', 'LAN2', 'LAN3', 'LAN4'].map((led, i) => {
              const active = isPointerOver ? ((pointer.x + i * 15) % 30 > 8) : (i < 5);
              const color = i === 1 ? (active ? '#22c55e' : '#15803d') : (active ? '#00f0ff' : '#0369a1');
              return (
                <circle
                  key={led}
                  cx={i * 13.5}
                  cy="0"
                  r="1.8"
                  fill={color}
                  style={{ filter: active ? `drop-shadow(0 0 3px ${color})` : 'none' }}
                />
              );
            })}
          </g>

          <text x="150" y="138" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#94a3b8" letterSpacing="0.14em">
            TRI-BAND WI-FI 7 // 10 Gbps FIBER
          </text>
        </svg>
      ) : isAccessories ? (
        <svg
          aria-label="Interactive desktop accessories organizer with cable and lighting"
          viewBox="0 0 300 150"
          role="img"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(88%, 270px)',
            height: '132px',
            overflow: 'visible',
            transform: `translate(-50%, -50%) perspective(500px) rotateX(${(50 - pointer.y) / 18}deg) rotateY(${(pointer.x - 50) / 28}deg)`,
            transition: 'transform 0.12s ease'
          }}
        >
          <defs>
            <linearGradient id="accessoryDeskGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#263b49" />
              <stop offset="100%" stopColor="#080d14" />
            </linearGradient>
            <linearGradient id="accessoryLightGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="50%" stopColor="#00f0ff" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
            <filter id="accessoryGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <ellipse cx="151" cy="132" rx="105" ry="7" fill="#02060a" opacity="0.7" />
          <path d="M35 86 L55 72 H237 L263 87 L239 113 H57 Z" fill="url(#accessoryDeskGrad)" stroke={isPointerOver ? '#38bdf8' : '#334b5b'} strokeWidth="1.4" />
          <path d="M55 72 H237 L250 79 H44 Z" fill="#2b4352" stroke="#5b8293" strokeWidth="0.8" />
          <rect x="47" y="78" width="196" height="3" rx="1.5" fill="url(#accessoryLightGrad)" style={{ filter: isPointerOver ? 'drop-shadow(0 0 6px #00f0ff)' : 'none' }} />

          <g aria-label="Desk lamp">
            <path d="M78 72 V38 L94 25 H119" fill="none" stroke="#5d7d8d" strokeWidth="4" strokeLinecap="round" />
            <path d="M78 72 V38 L94 25 H119" fill="none" stroke="#101a24" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M113 24 H134 L143 34 H105 Z" fill="#172733" stroke={isPointerOver ? '#67e8f9' : '#4a6a7b'} strokeWidth="1" />
            <path d="M110 33 H140 L132 50 H118 Z" fill={isPointerOver ? '#c8f6ff' : '#315467'} fillOpacity={isPointerOver ? 0.8 : 0.45} style={{ filter: isPointerOver ? 'drop-shadow(0 0 8px #00f0ff)' : 'none' }} />
          </g>

          <g aria-label="USB-C cable">
            <path d="M166 78 C177 62 204 64 210 83 C215 102 194 111 180 101 C170 94 181 86 194 91" fill="none" stroke="#0a1119" strokeWidth="7" strokeLinecap="round" />
            <path d="M166 78 C177 62 204 64 210 83 C215 102 194 111 180 101 C170 94 181 86 194 91" fill="none" stroke="url(#accessoryLightGrad)" strokeWidth="2.5" strokeLinecap="round" style={{ filter: isPointerOver ? 'drop-shadow(0 0 5px #00f0ff)' : 'none' }} />
            <rect x="157" y="73" width="13" height="8" rx="2" fill="#dbeafe" stroke="#64748b" strokeWidth="0.8" />
            <rect x="199" y="87" width="14" height="8" rx="2" fill="#182a36" stroke="#8edcf5" strokeWidth="0.8" />
          </g>

          <g aria-label="Cable organizer and charging hub">
            <rect x="51" y="89" width="52" height="17" rx="3" fill="#101b25" stroke="#52798b" />
            <circle cx="63" cy="97.5" r="4" fill="#071018" stroke="#8edcf5" />
            <circle cx="77" cy="97.5" r="4" fill="#071018" stroke="#8edcf5" />
            <circle cx="91" cy="97.5" r="4" fill="#071018" stroke="#8edcf5" />
            <rect x="113" y="88" width="30" height="19" rx="3" fill="#1c303e" stroke="#5d8292" />
            <path d="M119 94 H137 M119 99 H137" stroke="#8edcf5" strokeWidth="1" />
            <circle cx="118" cy="103" r="1.5" fill={isPointerOver ? '#00f0ff' : '#38bdf8'} />
            <text x="128" y="84" textAnchor="middle" fontSize="4.5" fill="#a9f2ff">USB HUB</text>
          </g>

          <path d="M39 113 H246 L239 121 H48 Z" fill="#05090e" stroke="#29495a" strokeWidth="1" />
          <path d="M60 121 V130 M224 121 V130" stroke="#030609" strokeWidth="4" strokeLinecap="round" />
          <text x="151" y="143" textAnchor="middle" fontSize="6.5" fontWeight="800" fill={isPointerOver ? '#67e8f9' : '#94a3b8'} letterSpacing="0.13em">
            {isPointerOver ? 'ACCESSORY DESK // POWER + LIGHT ACTIVE' : 'CABLES // LIGHTS // HUBS // DESK GEAR'}
          </text>
        </svg>
      ) : isWorkspace ? (
        <svg
          aria-label="Interactive curved ultrawide monitor and desk setup preview"
          viewBox="0 0 300 150"
          role="img"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(86%, 260px)',
            height: '130px',
            overflow: 'visible',
            transform: `translate(-50%, -50%) rotateZ(${(pointer.x - 50) / 45}deg)`,
            transition: 'transform 0.12s ease'
          }}
        >
          <defs>
            <linearGradient id="screenWallpaperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="50%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
            <linearGradient id="screenbarBeam" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="rgba(56, 189, 248, 0.45)" />
              <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
            </linearGradient>
          </defs>

          {/* Ambient ScreenBar Downward Light Cone */}
          <polygon
            points="120,32 180,32 245,120 55,120"
            fill="url(#screenbarBeam)"
            opacity={isPointerOver ? 0.9 : 0.4}
            style={{ transition: 'opacity 0.2s ease' }}
          />

          {/* Smart ScreenBar Light Bar on top of monitor */}
          <rect x="118" y="24" width="64" height="4" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1" />
          <line x1="122" y1="28" x2="178" y2="28" stroke="#38bdf8" strokeWidth="1.5" style={{ filter: isPointerOver ? 'drop-shadow(0 0 5px #38bdf8)' : 'none' }} />

          {/* Curved Ultrawide Display Outer Bezel (1800R curve) */}
          <path
            d="M52 32 Q150 26 248 32 C251 32 253 34 253 37 L248 94 C248 97 246 99 243 99 Q150 93 57 99 C54 99 52 97 52 94 L47 37 C47 34 49 32 52 32 Z"
            fill="#090d16"
            stroke={isPointerOver ? '#38bdf8' : '#334155'}
            strokeWidth="1.5"
            style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.7))' }}
          />

          {/* OLED Display Surface with Code / UI Timeline */}
          <path
            d="M55 35 Q150 29 245 35 L241 91 Q150 85 59 91 Z"
            fill="url(#screenWallpaperGrad)"
            opacity="0.95"
          />

          {/* Code Window */}
          <rect x="68" y="42" width="75" height="40" rx="3" fill="rgba(15, 23, 42, 0.75)" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="0.8" />
          <line x1="74" y1="50" x2="110" y2="50" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="74" y1="56" x2="132" y2="56" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="82" y1="62" x2="120" y2="62" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="82" y1="68" x2="105" y2="68" stroke="#f472b6" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="74" y1="74" x2="95" y2="74" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />

          {/* Analytics Chart Window */}
          <rect x="156" y="42" width="78" height="40" rx="3" fill="rgba(15, 23, 42, 0.75)" stroke="rgba(2, 132, 199, 0.4)" strokeWidth="0.8" />
          <path d="M164 74 L175 64 L188 68 L202 54 L216 58 L224 48" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />

          {/* Articulated Gas-Spring Monitor Arm */}
          <path d="M144 96 L142 122 H158 L156 96" fill="#1e293b" stroke="#475569" strokeWidth="1" />
          <rect x="135" y="122" width="30" height="5" rx="1.5" fill="#0f172a" stroke="#64748b" strokeWidth="1" />

          {/* Desk Mat Surface */}
          <rect x="42" y="127" width="216" height="4" rx="2" fill="#1e293b" stroke={isPointerOver ? '#38bdf8' : '#334155'} strokeWidth="0.8" />

          <text x="150" y="141" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#94a3b8" letterSpacing="0.14em">
            49\" CURVED OLED // ERGONOMIC WORKSPACE
          </text>
        </svg>
      ) : isPower ? (
        <svg
          aria-label="Interactive 850W Platinum power supply preview"
          viewBox="0 0 300 150"
          role="img"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(86%, 260px)',
            height: '130px',
            overflow: 'visible',
            transform: `translate(-50%, -50%) rotateZ(${(pointer.x - 50) / 45}deg)`,
            transition: 'transform 0.12s ease'
          }}
        >
          <defs>
            <linearGradient id="psuBody" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="60%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#070a10" />
            </linearGradient>
            <linearGradient id="voltageArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#00f0ff" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
          </defs>

          {/* Steel PSU Chassis */}
          <rect
            x="48"
            y="32"
            width="204"
            height="92"
            rx="6"
            fill="url(#psuBody)"
            stroke={isPointerOver ? '#22c55e' : '#334155'}
            strokeWidth="1.3"
            style={{ filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.7))' }}
          />

          {/* Left Side: 135mm Fluid-Dynamic Fan Intake & Honeycomb Guard */}
          <circle cx="112" cy="78" r="36" fill="#070a10" stroke="#334155" strokeWidth="1.5" />
          <g stroke="#1e293b" strokeWidth="0.8" fill="none">
            <circle cx="112" cy="78" r="30" strokeDasharray="3 3" />
            <circle cx="112" cy="78" r="22" strokeDasharray="2 3" />
            <circle cx="112" cy="78" r="14" strokeDasharray="2 2" />
          </g>

          {/* Platinum Fan Badge */}
          <circle cx="112" cy="78" r="10" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
          <path d="M109 74 L115 78 L109 82 Z" fill={isPointerOver ? '#22c55e' : '#38bdf8'} />

          {/* Electric Voltage Surge / Lightning Arc */}
          <path
            d="M85 64 L102 76 L96 79 L122 94 L114 80 L124 76 Z"
            fill="url(#voltageArcGrad)"
            opacity={isPointerOver ? 0.95 : 0.25}
            style={{ filter: isPointerOver ? 'drop-shadow(0 0 6px #00f0ff)' : 'none', transition: 'opacity 0.15s ease' }}
          />

          {/* Right Side: Modular Cable Socket Grid */}
          <g transform="translate(172, 42)">
            <rect x="0" y="0" width="32" height="14" rx="2" fill="#070a10" stroke="#475569" strokeWidth="1" />
            <path d="M4 3 H28 M4 7 H28 M4 11 H28" stroke={isPointerOver ? '#22c55e' : '#334155'} strokeWidth="1.2" strokeDasharray="2 1.5" />
            <text x="16" y="20" textAnchor="middle" fontSize="4.5" fontWeight="700" fill="#94a3b8">ATX 24P</text>

            <rect x="38" y="0" width="28" height="14" rx="2" fill="#070a10" stroke="#475569" strokeWidth="1" />
            <path d="M42 4 H62 M42 10 H62" stroke={isPointerOver ? '#38bdf8' : '#334155'} strokeWidth="1.5" strokeDasharray="2 2" />
            <text x="52" y="20" textAnchor="middle" fontSize="4.5" fontWeight="700" fill="#94a3b8">PCIe 8P</text>

            <rect x="0" y="26" width="32" height="12" rx="2" fill="#070a10" stroke={isPointerOver ? '#00f0ff' : '#475569'} strokeWidth="1" />
            <path d="M4 30 H28 M4 34 H28" stroke="#00f0ff" strokeWidth="1.2" strokeDasharray="1.8 1.2" opacity={isPointerOver ? 1 : 0.5} />
            <text x="16" y="44" textAnchor="middle" fontSize="4.5" fontWeight="700" fill="#7dd3fc">600W PCIe 5</text>

            <rect x="42" y="26" width="22" height="14" rx="2" fill="#070a10" stroke="#64748b" strokeWidth="1" />
            <rect x={isPointerOver ? "44" : "52"} y="28" width="10" height="10" rx="1.5" fill={isPointerOver ? "#22c55e" : "#334155"} style={{ filter: isPointerOver ? 'drop-shadow(0 0 5px #22c55e)' : 'none', transition: 'all 0.2s ease' }} />
            <text x="53" y="46" textAnchor="middle" fontSize="4.5" fontWeight="700" fill="#94a3b8">I / O</text>
          </g>

          <text x="150" y="139" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#94a3b8" letterSpacing="0.14em">
            850W ATX 3.0 // 80 PLUS PLATINUM // FULLY MODULAR
          </text>
        </svg>
      ) : null}

      <span style={{ position: 'absolute', right: '12px', bottom: '10px', color: 'rgba(222, 246, 255, 0.75)', fontSize: '10px', letterSpacing: '0.1em' }}>MOVE TO SCAN</span>
    </div>
  );
};

export default CategoryVisual;
export { CategoryVisual };
