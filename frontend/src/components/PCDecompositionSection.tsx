import { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useProgress, Html } from '@react-three/drei';
import { Link } from 'react-router-dom';
import {
  PCModel,
  GPU3DModel,
  CPU3DModel,
  RAM3DModel,
  Motherboard3DModel,
  PSU3DModel,
  Fan3DModel,
  Chassis3DModel
} from './PCModel';
import { useCart } from '../context/CartContext';
import type { Product } from '../services/api';

interface PCDecompositionSectionProps {
  products?: Product[];
  onSelectCategory?: (category: string, subcategory?: string) => void;
}

interface ComponentSpec {
  label: string;
  value: string;
}

interface InspectionComponentConfig {
  id: string;
  anchorId: string;
  title: string;
  badge: string;
  subtitle: string;
  accentColor: string;
  secondaryColor: string;
  glowColor: string;
  categoryName: string;
  subcategoryName: string;
  specs: ComponentSpec[];
  defaultProducts: Product[];
}

// 3D Hotspots placed on the fully assembled PC
interface AssembledHotspot {
  id: string;
  categoryLabel: string;
  shortCode: string;
  targetAnchor: string;
  position: [number, number, number];
}

const ASSEMBLED_HOTSPOTS: AssembledHotspot[] = [
  {
    id: 'gpu',
    categoryLabel: 'GPUs',
    shortCode: 'GPU',
    targetAnchor: 'inspect-gpu',
    position: [0.12, -0.16, 0.05]
  },
  {
    id: 'cpu',
    categoryLabel: 'CPUs',
    shortCode: 'CPU',
    targetAnchor: 'inspect-cpu',
    position: [0.08, 0.25, -0.42]
  },
  {
    id: 'ram',
    categoryLabel: 'RAM',
    shortCode: 'RAM',
    targetAnchor: 'inspect-ram',
    position: [0.56, 0.38, -0.18]
  },
  {
    id: 'motherboard',
    categoryLabel: 'Motherboards',
    shortCode: 'MB',
    targetAnchor: 'inspect-motherboard',
    position: [-0.16, 0.12, -0.40]
  },
  {
    id: 'fan',
    categoryLabel: 'Case Fans',
    shortCode: 'FAN',
    targetAnchor: 'inspect-fan',
    position: [-0.48, 0.44, 0.15]
  },
  {
    id: 'psu',
    categoryLabel: 'Power Supplies',
    shortCode: 'PSU',
    targetAnchor: 'inspect-psu',
    position: [-0.15, -1.05, 0.02]
  },
  {
    id: 'chassis',
    categoryLabel: 'Gaming Desktops',
    shortCode: 'CASE',
    targetAnchor: 'inspect-chassis',
    position: [-0.58, -0.22, 0.35]
  }
];

// Rich fallback items so every component category has available products to inspect and buy
const INSPECTION_CONFIGS: InspectionComponentConfig[] = [
  {
    id: 'gpu',
    anchorId: 'inspect-gpu',
    title: 'GPUs',
    badge: 'GRAPHICS PROCESSING UNITS // ADA LOVELACE',
    subtitle: 'Flagship NVIDIA GeForce RTX graphics with ultra-fast GDDR6X memory, 4th Gen Tensor Cores, and DLSS 3.5 AI Frame Generation.',
    accentColor: '#00ff88',
    secondaryColor: '#10b981',
    glowColor: 'rgba(0, 255, 136, 0.22)',
    categoryName: 'PC Components',
    subcategoryName: 'GPUs',
    specs: [
      { label: 'VRAM Architecture', value: '24GB GDDR6X' },
      { label: 'CUDA Cores', value: '16,384 Cores' },
      { label: 'Ray Tracing', value: '3rd Gen RT Cores' },
      { label: 'Power Target', value: '450W TGP' }
    ],
    defaultProducts: [
      {
        id: 16,
        name: 'Performance Graphics Card',
        description: 'High-end graphics card for 4K ray tracing and high refresh rates.',
        price: 699.00,
        stockQuantity: 12,
        category: 'Components',
        subcategory: 'Graphics Cards',
        imageUrl: 'https://images.unsplash.com/photo-1591488320449-011701bb6704',
        createdAt: '2026-08-25T02:00:00'
      },
      {
        id: 35,
        name: 'NVIDIA GeForce RTX 4070 Super',
        description: 'High-end graphics card for 4K gaming, ray tracing, and demanding creative applications.',
        price: 599.99,
        stockQuantity: 10,
        category: 'PC Components',
        subcategory: 'Graphics Cards',
        imageUrl: 'https://images.unsplash.com/photo-1591488320449-011701bb6704',
        createdAt: '2026-10-09T09:00:08'
      },
      {
        id: 101,
        name: 'GeForce RTX 4090 Founders Edition',
        description: 'Ultimate 24GB GDDR6X flagship GPU with dual-fan flow-through thermals and DLSS 3.5.',
        price: 1599.00,
        stockQuantity: 5,
        category: 'PC Components',
        subcategory: 'GPUs',
        imageUrl: 'https://images.unsplash.com/photo-1591488320449-011701bb6704',
        createdAt: '2026-10-09T09:00:00'
      }
    ]
  },
  {
    id: 'cpu',
    anchorId: 'inspect-cpu',
    title: 'CPUs',
    badge: 'COMPUTE ENGINE // DESKTOP PROCESSORS',
    subtitle: 'Intel Core & AMD Ryzen processors delivering hybrid multi-core performance, hyper-threaded multitasking, and ultra-high boost clocks.',
    accentColor: '#00f0ff',
    secondaryColor: '#06b6d4',
    glowColor: 'rgba(0, 240, 255, 0.22)',
    categoryName: 'PC Components',
    subcategoryName: 'CPUs',
    specs: [
      { label: 'Core Topology', value: '24 Cores (8P + 16E)' },
      { label: 'Max Frequency', value: '6.0 GHz Max Turbo' },
      { label: 'Smart Cache', value: '36MB High-Speed Cache' },
      { label: 'Socket Support', value: 'LGA1700 / AM5' }
    ],
    defaultProducts: [
      {
        id: 36,
        name: 'Intel Core i7 Desktop Processor',
        description: 'High-performance desktop processor with hybrid cores for gaming, streaming, and productivity.',
        price: 379.99,
        stockQuantity: 17,
        category: 'PC Components',
        subcategory: 'Processors',
        imageUrl: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e',
        createdAt: '2026-10-09T09:00:09'
      },
      {
        id: 102,
        name: 'Intel Core i9-14900KS Processor',
        description: 'Unlocked 24-core flagship desktop CPU with up to 6.2 GHz boost frequency for extreme gaming.',
        price: 599.00,
        stockQuantity: 8,
        category: 'PC Components',
        subcategory: 'CPUs',
        imageUrl: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e',
        createdAt: '2026-10-09T09:00:00'
      },
      {
        id: 103,
        name: 'AMD Ryzen 7 7800X3D Processor',
        description: '8-core gaming powerhouse with 3D V-Cache technology and ultra-low power consumption.',
        price: 449.00,
        stockQuantity: 14,
        category: 'PC Components',
        subcategory: 'CPUs',
        imageUrl: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e',
        createdAt: '2026-10-09T09:00:00'
      }
    ]
  },
  {
    id: 'ram',
    anchorId: 'inspect-ram',
    title: 'RAM',
    badge: 'HIGH-SPEED MEMORY // DDR5 OVERCLOCKING',
    subtitle: 'Next-gen dual-channel DDR5 memory with forged aluminum heat spreaders, ultra-tight timings, and dynamic addressable RGB lighting.',
    accentColor: '#ec4899',
    secondaryColor: '#06b6d4',
    glowColor: 'rgba(236, 72, 153, 0.22)',
    categoryName: 'PC Components',
    subcategoryName: 'RAM',
    specs: [
      { label: 'Bandwidth', value: '6400 MT/s' },
      { label: 'Configuration', value: '64GB Kit (2x32GB)' },
      { label: 'Tested Timings', value: 'CL30-38-38-96' },
      { label: 'Overclock Profiles', value: 'Intel XMP 3.0 & EXPO' }
    ],
    defaultProducts: [
      {
        id: 24,
        name: 'DDR5 Memory Kit',
        description: 'High-speed dual-channel DDR5 memory with optimized low-latency timing and heat spreaders.',
        price: 149.00,
        stockQuantity: 25,
        category: 'Components',
        subcategory: 'Memory',
        imageUrl: 'https://images.unsplash.com/photo-1562976540-1502c2145186',
        createdAt: '2026-08-25T02:00:00'
      },
      {
        id: 104,
        name: 'Corsair Dominator Titanium 64GB DDR5',
        description: 'Premium forged aluminum heatspreaders with interchangeable top bars and 6400MHz speeds.',
        price: 249.00,
        stockQuantity: 11,
        category: 'PC Components',
        subcategory: 'RAM',
        imageUrl: 'https://images.unsplash.com/photo-1562976540-1502c2145186',
        createdAt: '2026-10-09T09:00:00'
      },
      {
        id: 105,
        name: 'G.Skill Trident Z5 RGB 32GB DDR5',
        description: 'Dual-channel 6000MHz memory modules with streamlined RGB lightbar and high-grade ICs.',
        price: 129.00,
        stockQuantity: 18,
        category: 'PC Components',
        subcategory: 'RAM',
        imageUrl: 'https://images.unsplash.com/photo-1562976540-1502c2145186',
        createdAt: '2026-10-09T09:00:00'
      }
    ]
  },
  {
    id: 'motherboard',
    anchorId: 'inspect-motherboard',
    title: 'Motherboards',
    badge: 'FOUNDATION // ATX CHIPSET ARCHITECTURE',
    subtitle: 'Heavyweight gaming motherboards engineered with armored VRM power stages, PCIe 5.0 expansion, multi-gigabit Wi-Fi 7, and Gen5 M.2 slots.',
    accentColor: '#ff3366',
    secondaryColor: '#f43f5e',
    glowColor: 'rgba(255, 51, 102, 0.22)',
    categoryName: 'PC Components',
    subcategoryName: 'Motherboards',
    specs: [
      { label: 'Chipset Standard', value: 'Intel Z790 / AMD B650' },
      { label: 'Expansion Slot', value: 'PCIe 5.0 x16 Reinforced' },
      { label: 'M.2 NVMe Storage', value: '4x Gen5 & Gen4 Slots' },
      { label: 'Networking Matrix', value: 'Wi-Fi 7 + 2.5G Intel LAN' }
    ],
    defaultProducts: [
      {
        id: 37,
        name: 'MSI B650 Gaming Motherboard',
        description: 'Modern ATX gaming motherboard with Wi-Fi, DDR5 support, and high-speed expansion slots.',
        price: 189.99,
        stockQuantity: 13,
        category: 'PC Components',
        subcategory: 'Motherboards',
        imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475',
        createdAt: '2026-10-09T09:00:10'
      },
      {
        id: 106,
        name: 'ASUS ROG Maximus Z790 Dark Hero',
        description: 'Flagship Intel motherboard with 20+1 power stages, Polymo lighting, and dual Thunderbolt 4 ports.',
        price: 499.00,
        stockQuantity: 6,
        category: 'PC Components',
        subcategory: 'Motherboards',
        imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475',
        createdAt: '2026-10-09T09:00:00'
      },
      {
        id: 107,
        name: 'Gigabyte Z790 AORUS Elite AX',
        description: 'Full-featured ATX board with heavy thermal armor, Wi-Fi 6E, and advanced DDR5 memory routing.',
        price: 259.00,
        stockQuantity: 15,
        category: 'PC Components',
        subcategory: 'Motherboards',
        imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475',
        createdAt: '2026-10-09T09:00:00'
      }
    ]
  },
  {
    id: 'psu',
    anchorId: 'inspect-psu',
    title: 'Power Supplies',
    badge: 'POWER DELIVERY // 80 PLUS TITANIUM',
    subtitle: 'Fully modular power supplies featuring 100% Japanese capacitors, ATX 3.0 compliance, dedicated PCIe 5.0 12VHPWR cables, and ultra-silent operation.',
    accentColor: '#f59e0b',
    secondaryColor: '#fbbf24',
    glowColor: 'rgba(245, 158, 11, 0.22)',
    categoryName: 'PC Components',
    subcategoryName: 'Power Supplies',
    specs: [
      { label: 'Continuous Output', value: '1000W Sustained' },
      { label: 'Efficiency Rating', value: '80 PLUS Titanium (94%+)' },
      { label: 'Compliance Standard', value: 'ATX 3.0 & PCIe 5.0 Ready' },
      { label: 'Acoustic Curve', value: 'Zero-RPM Fluid Bearing' }
    ],
    defaultProducts: [
      {
        id: 18,
        name: 'Modular Power Supply',
        description: '80+ Gold certified fully modular power supply unit with quiet fan operation.',
        price: 139.00,
        stockQuantity: 18,
        category: 'Power',
        subcategory: 'Power Supplies',
        imageUrl: 'https://images.unsplash.com/photo-1624705002806-5d72df19c3ad',
        createdAt: '2026-08-25T02:00:00'
      },
      {
        id: 41,
        name: 'Corsair RM850x Power Supply',
        description: 'Fully modular 850W power supply with high efficiency and modern graphics card connectors.',
        price: 149.99,
        stockQuantity: 15,
        category: 'PC Components',
        subcategory: 'Power Supplies',
        imageUrl: 'https://images.unsplash.com/photo-1624705002806-5d72df19c3ad',
        createdAt: '2026-10-09T09:00:14'
      },
      {
        id: 108,
        name: 'Seasonic Prime TX-1000 Titanium',
        description: 'Ultra-tier 1000W 80 PLUS Titanium power supply with micro-tolerance load regulation and 12-year warranty.',
        price: 299.00,
        stockQuantity: 9,
        category: 'PC Components',
        subcategory: 'Power Supplies',
        imageUrl: 'https://images.unsplash.com/photo-1624705002806-5d72df19c3ad',
        createdAt: '2026-10-09T09:00:00'
      }
    ]
  },
  {
    id: 'fan',
    anchorId: 'inspect-fan',
    title: 'Case Fans & Cooling',
    badge: 'THERMAL DYNAMICS // LIQUID & AIRFLOW',
    subtitle: 'High-static pressure PWM cooling fans and all-in-one liquid coolers delivering maximum thermal dissipation with whisper-quiet acoustics.',
    accentColor: '#06b6d4',
    secondaryColor: '#14b8a6',
    glowColor: 'rgba(6, 182, 212, 0.22)',
    categoryName: 'Accessories',
    subcategoryName: 'Fans',
    specs: [
      { label: 'Airflow Delivery', value: '78.9 CFM High Flow' },
      { label: 'Static Pressure', value: '2.6 mm-H2O' },
      { label: 'Acoustic Sound', value: '< 22.5 dBA Whisper Quiet' },
      { label: 'Illumination Type', value: 'Dual ARGB Halo Loops' }
    ],
    defaultProducts: [
      {
        id: 39,
        name: 'Corsair iCUE 240mm AIO Cooler',
        description: '240mm all-in-one liquid CPU cooler with addressable RGB lighting and quiet pump operation.',
        price: 129.99,
        stockQuantity: 16,
        category: 'PC Components',
        subcategory: 'Cooling',
        imageUrl: 'https://images.unsplash.com/photo-1591488320449-011701bb6704',
        createdAt: '2026-10-09T09:00:12'
      },
      {
        id: 109,
        name: 'Lian Li UNI Fan SL-Infinity 120 (3-Pack)',
        description: 'Modular interlocking daisy-chain 120mm PWM fans with infinity mirror ARGB lighting.',
        price: 99.00,
        stockQuantity: 22,
        category: 'Accessories',
        subcategory: 'Fans',
        imageUrl: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c',
        createdAt: '2026-10-09T09:00:00'
      },
      {
        id: 110,
        name: 'Noctua NF-A12x25 PWM Chromax.Black',
        description: 'Next-generation ultra-quiet 120mm fan with Sterrox LCP impeller and SSO2 bearings.',
        price: 34.90,
        stockQuantity: 30,
        category: 'Accessories',
        subcategory: 'Fans',
        imageUrl: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c',
        createdAt: '2026-10-09T09:00:00'
      }
    ]
  },
  {
    id: 'chassis',
    anchorId: 'inspect-chassis',
    title: 'Gaming Desktops & Cases',
    badge: 'ENCLOSURES // BATTLESTATION CHASSIS',
    subtitle: 'Precision CNC-machined panoramic gaming towers with dual-chamber cable management, toolless modular panels, and tempered glass showcases.',
    accentColor: '#6366f1',
    secondaryColor: '#818cf8',
    glowColor: 'rgba(99, 102, 241, 0.22)',
    categoryName: 'Devices',
    subcategoryName: 'Gaming Desktops',
    specs: [
      { label: 'Chassis Type', value: 'Dual-Chamber E-ATX' },
      { label: 'Panel Material', value: 'Panoramic Tempered Glass' },
      { label: 'Radiator Support', value: 'Up to 3x 360mm / 420mm' },
      { label: 'Front Panel I/O', value: 'USB 3.2 Gen 2x2 Type-C' }
    ],
    defaultProducts: [
      {
        id: 3,
        name: 'Legion Y540 Gaming Tower',
        description: 'High-performance gaming desktop with fast storage, dedicated graphics, and RGB accents.',
        price: 900.00,
        stockQuantity: 8,
        category: 'Gaming',
        subcategory: 'Gaming Desktops',
        imageUrl: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c',
        createdAt: '2026-05-19T13:43:22'
      },
      {
        id: 38,
        name: 'NZXT H7 Flow PC Case',
        description: 'Airflow-focused mid-tower PC case with tempered glass and support for large graphics cards.',
        price: 129.99,
        stockQuantity: 20,
        category: 'PC Components',
        subcategory: 'PC Cases',
        imageUrl: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c',
        createdAt: '2026-10-09T09:00:11'
      },
      {
        id: 111,
        name: 'Lian Li O11 Dynamic EVO RGB',
        description: 'Dual-chamber showpiece chassis with panoramic glass and integrated dual ARGB strips.',
        price: 169.00,
        stockQuantity: 14,
        category: 'Devices',
        subcategory: 'Gaming Desktops',
        imageUrl: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c',
        createdAt: '2026-10-09T09:00:00'
      }
    ]
  }
];

// Cyberpunk 3D Asset Loading Screen
function CanvasLoader() {
  const { progress, active } = useProgress();
  if (!active && progress >= 100) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0a0d14',
        zIndex: 50,
        color: '#f3f4f6',
        fontFamily: 'monospace',
        padding: '24px'
      }}
    >
      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          border: '3px solid rgba(0, 229, 255, 0.2)',
          borderTop: '3px solid #00e5ff',
          animation: 'spinLoader 1s linear infinite',
          marginBottom: '24px'
        }}
      />
      <div style={{ fontSize: '13px', letterSpacing: '0.2em', color: '#00e5ff', marginBottom: '8px' }}>
        // SYSTEM INITIALIZATION //
      </div>
      <div style={{ fontSize: '18px', fontWeight: 'bold', letterSpacing: '0.08em', marginBottom: '16px' }}>
        LOADING ASSEMBLED 3D WORKSTATION ({Math.round(progress)}%)
      </div>
      <div
        style={{
          width: '280px',
          height: '6px',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '3px',
          overflow: 'hidden',
          marginBottom: '12px'
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${Math.round(progress)}%`,
            backgroundColor: '#00e5ff',
            boxShadow: '0 0 12px #00e5ff',
            transition: 'width 0.2s ease-out'
          }}
        />
      </div>
      <div style={{ fontSize: '11px', color: '#64748b', letterSpacing: '0.05em' }}>
        CALIBRATING ASSEMBLED MESH &bull; 71.8 MB BUFFER
      </div>
      <style>{`
        @keyframes spinLoader {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// Background SVG Cyber Wave Ribbons (matching the uploaded reference image's neon green curves)
function CyberWaveBackground({ accentColor = '#00ff88', glowColor = 'rgba(0, 255, 136, 0.2)' }: { accentColor: string; glowColor: string }) {
  const gradId = `waveGrad-${accentColor.replace('#', '')}`;
  const filterId = `neonGlow-${accentColor.replace('#', '')}`;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0
      }}
    >
      {/* Radiant ambient glow */}
      <div
        style={{
          position: 'absolute',
          bottom: '-10%',
          right: '5%',
          width: '70vw',
          height: '55vh',
          background: `radial-gradient(circle at 75% 70%, ${glowColor} 0%, transparent 70%)`,
          filter: 'blur(40px)',
          opacity: 0.8
        }}
      />
      <svg
        viewBox="0 0 1440 600"
        fill="none"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: 0.85
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.9" />
            <stop offset="40%" stopColor={accentColor} stopOpacity="0.45" />
            <stop offset="75%" stopColor={accentColor} stopOpacity="0.15" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.0" />
          </linearGradient>
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Sinusoidal Wave Ribbons that curve gracefully across the bottom right and middle */}
        <g filter={`url(#${filterId})`}>
          <path
            d="M 1440 380 C 1200 480 920 540 680 470 C 440 400 240 460 0 550"
            stroke={`url(#${gradId})`}
            strokeWidth="2.2"
            fill="none"
          />
          <path
            d="M 1440 410 C 1180 500 900 550 650 490 C 420 430 220 480 0 570"
            stroke={`url(#${gradId})`}
            strokeWidth="1.8"
            fill="none"
          />
          <path
            d="M 1440 435 C 1160 520 880 560 620 505 C 400 450 200 500 0 585"
            stroke={`url(#${gradId})`}
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M 1440 460 C 1140 540 860 570 590 520 C 380 470 180 520 0 600"
            stroke={`url(#${gradId})`}
            strokeWidth="1.2"
            fill="none"
          />
          <path
            d="M 1440 485 C 1120 555 840 580 560 535 C 360 490 160 535 0 600"
            stroke={`url(#${gradId})`}
            strokeWidth="1.0"
            fill="none"
          />
          <path
            d="M 1440 510 C 1100 570 820 590 530 550 C 340 510 140 550 0 600"
            stroke={`url(#${gradId})`}
            strokeWidth="0.8"
            fill="none"
          />
          <path
            d="M 1440 530 C 1080 585 800 600 500 565 C 320 530 120 565 0 600"
            stroke={`url(#${gradId})`}
            strokeWidth="0.8"
            fill="none"
          />
          {/* Subtle upper harmonic crest */}
          <path
            d="M 1440 280 C 1220 340 960 380 740 330 C 520 280 320 320 0 420"
            stroke={`url(#${gradId})`}
            strokeWidth="1.0"
            strokeDasharray="4 6"
            fill="none"
            opacity="0.5"
          />
        </g>
      </svg>
    </div>
  );
}

// Interactive Product Rig:
// - Rotates to inspect product when scrolling the page
// - When not scrolling, moving mouse on the 3D viewer interactively tilts and pans the product
// - Smooth spring interpolation
interface InteractiveProductRigProps {
  sectionRef?: React.RefObject<HTMLElement | null>;
  mousePosRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  children: React.ReactNode;
}

function InteractiveProductRig({
  sectionRef,
  mousePosRef,
  children
}: InteractiveProductRigProps) {
  const rigRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (!rigRef.current) return;

    // 1. SCROLL-DRIVEN INSPECTION
    let scrollProgress = 0.5;
    if (sectionRef && sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = vh + rect.height;
      const current = vh - rect.top;
      scrollProgress = THREE.MathUtils.clamp(current / total, 0, 1);
    }

    // Expressive 3D turntable motion & elevation when scrolling through component sections
    const scrollDelta = scrollProgress - 0.5;
    const targetScrollRotY = scrollDelta * 1.6;
    const targetScrollRotX = scrollDelta * 0.48;
    const targetScrollRotZ = scrollDelta * 0.12;
    const targetScrollPosY = -scrollDelta * 0.32;

    // 2. MOUSE-MOVEMENT INTERACTION (when mouse moves on the 3D product card)
    const targetMouseX = mousePosRef.current.active ? mousePosRef.current.x : 0;
    const targetMouseY = mousePosRef.current.active ? mousePosRef.current.y : 0;

    const targetMouseRotY = targetMouseX * 0.55;
    const targetMouseRotX = -targetMouseY * 0.38;
    const targetMousePosX = targetMouseX * 0.15;
    const targetMousePosY = targetMouseY * 0.10;

    // 3. COMBINE BOTH SMOOTHLY
    const targetRotY = targetScrollRotY + targetMouseRotY;
    const targetRotX = targetScrollRotX + targetMouseRotX;
    const targetRotZ = targetScrollRotZ;
    const targetPosX = targetMousePosX;
    const targetPosY = targetScrollPosY + targetMousePosY;

    const lerpFactor = Math.min(1, delta * 6.8);
    rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetRotY, lerpFactor);
    rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetRotX, lerpFactor);
    rigRef.current.rotation.z = THREE.MathUtils.lerp(rigRef.current.rotation.z, targetRotZ, lerpFactor);
    rigRef.current.position.x = THREE.MathUtils.lerp(rigRef.current.position.x, targetPosX, lerpFactor);
    rigRef.current.position.y = THREE.MathUtils.lerp(rigRef.current.position.y, targetPosY, lerpFactor);
  });

  return <group ref={rigRef}>{children}</group>;
}

// Interactive 3D Hardware Model Viewers for Each Component
function Component3DViewer({
  componentId,
  accentColor,
  sectionRef
}: {
  componentId: string;
  accentColor: string;
  sectionRef?: React.RefObject<HTMLElement | null>;
}) {
  const mousePosRef = useRef({ x: 0, y: 0, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      mousePosRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mousePosRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mousePosRef.current.active = true;
    }
  };

  const handlePointerLeave = () => {
    mousePosRef.current.active = false;
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '520px',
        height: '380px',
        borderRadius: '16px',
        overflow: 'hidden',
        border: 'none',
        outline: 'none',
        backgroundColor: 'transparent',
        boxShadow: 'none',
        margin: '12px 0',
        cursor: 'grab'
      }}
    >
      {/* Top Left Status Badge */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          zIndex: 10,
          backgroundColor: 'rgba(4, 6, 12, 0.88)',
          backdropFilter: 'blur(8px)',
          border: 'none',
          outline: 'none',
          borderRadius: '999px',
          padding: '4px 10px',
          fontSize: '10px',
          fontWeight: '700',
          color: accentColor,
          letterSpacing: '0.08em',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          pointerEvents: 'none',
          boxShadow: `0 2px 8px rgba(0,0,0,0.6)`
        }}
      >
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: accentColor,
            boxShadow: `0 0 8px ${accentColor}`,
            animation: 'pulseDot 1.4s infinite alternate'
          }}
        />
        <span>INTERACTIVE 3D HARDWARE</span>
      </div>

      {/* Top Right Hint */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          zIndex: 10,
          backgroundColor: 'rgba(4, 6, 12, 0.8)',
          backdropFilter: 'blur(8px)',
          border: 'none',
          outline: 'none',
          borderRadius: '8px',
          padding: '4px 9px',
          fontSize: '10px',
          color: '#94a3b8',
          letterSpacing: '0.04em',
          pointerEvents: 'none'
        }}
      >
        ✦ Scroll to Inspect &bull; Move Mouse to Tilt
      </div>

      {/* 3D Canvas */}
      <Canvas
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        style={{ width: '100%', height: '100%' }}
      >
        {/* Studio Lighting Rig: Front Key, Side Fills, Underside Bounce & Specular Rim */}
        <ambientLight intensity={2.8} color="#ffffff" />
        <directionalLight position={[0, 4, 8]} intensity={4.8} color="#ffffff" />
        <directionalLight position={[-7, 4, 5]} intensity={3.5} color="#f1f5f9" />
        <directionalLight position={[7, 4, 5]} intensity={3.5} color="#f1f5f9" />
        <directionalLight position={[0, -6, 5]} intensity={3.2} color="#cbd5e1" />
        <directionalLight position={[0, 7, -3]} intensity={3.6} color="#ffffff" />
        <pointLight position={[0, -1, 3.5]} intensity={4.0} color={accentColor} distance={9} />
        <pointLight position={[3, 3, -2]} intensity={2.4} color="#38bdf8" distance={9} />

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minDistance={2.2}
          maxDistance={6.5}
          autoRotate={false}
          dampingFactor={0.08}
        />

        <Suspense fallback={null}>
          <InteractiveProductRig sectionRef={sectionRef} mousePosRef={mousePosRef}>
            {componentId === 'gpu' && <GPU3DModel />}
            {componentId === 'cpu' && <CPU3DModel />}
            {componentId === 'ram' && <RAM3DModel />}
            {componentId === 'motherboard' && <Motherboard3DModel />}
            {componentId === 'psu' && <PSU3DModel />}
            {componentId === 'fan' && <Fan3DModel />}
            {componentId === 'chassis' && <Chassis3DModel />}
          </InteractiveProductRig>
        </Suspense>
      </Canvas>
    </div>
  );
}

// Single Component Inspection Section matching Image 2
function SingleComponentSection({
  config,
  allProducts,
  onSelectCategory
}: {
  config: InspectionComponentConfig;
  allProducts: Product[];
  onSelectCategory?: (category: string, subcategory?: string) => void;
}) {
  const { addToCart } = useCart();
  const [addedMap, setAddedMap] = useState<Record<number, boolean>>({});
  const sectionRef = useRef<HTMLElement>(null);

  // Match products from live database / props or combine with rich fallback items
  const matchingLiveProducts = allProducts.filter((p) => {
    const pSub = (p.subcategory || '').toLowerCase();
    const pName = (p.name || '').toLowerCase();
    const pCat = (p.category || '').toLowerCase();
    const targetSub = config.subcategoryName.toLowerCase();
    const targetTitle = config.title.toLowerCase();

    if (config.id === 'gpu') {
      return pSub.includes('gpu') || pSub.includes('graphic') || pName.includes('rtx') || pName.includes('gpu') || pName.includes('graphics card');
    }
    if (config.id === 'cpu') {
      return pSub.includes('cpu') || pSub.includes('processor') || pName.includes('intel') || pName.includes('core i') || pName.includes('ryzen');
    }
    if (config.id === 'ram') {
      return pSub.includes('ram') || pSub.includes('memory') || pName.includes('ddr5') || pName.includes('ram');
    }
    if (config.id === 'motherboard') {
      return pSub.includes('motherboard') || pName.includes('motherboard') || pName.includes('b650') || pName.includes('z790');
    }
    if (config.id === 'psu') {
      return pSub.includes('power') || pCat.includes('power') || pName.includes('power supply') || pName.includes('psu') || pName.includes('rm850');
    }
    if (config.id === 'fan') {
      return pSub.includes('fan') || pSub.includes('cooling') || pName.includes('cooler') || pName.includes('fan') || pName.includes('aio');
    }
    if (config.id === 'chassis') {
      return pSub.includes('case') || pSub.includes('desktop') || pName.includes('chassis') || pName.includes('tower') || pName.includes('h7 flow') || pName.includes('legion y540');
    }
    return pSub.includes(targetSub) || pName.includes(targetTitle);
  });

  // Combine matching live products with config defaults (deduplicating by ID)
  const combinedMap = new Map<number, Product>();
  matchingLiveProducts.forEach((p) => combinedMap.set(p.id, p));
  config.defaultProducts.forEach((p) => {
    if (!combinedMap.has(p.id)) {
      combinedMap.set(p.id, p);
    }
  });
  const displayProducts = Array.from(combinedMap.values()).slice(0, 4);

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    setAddedMap((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedMap((prev) => ({ ...prev, [product.id]: false }));
    }, 1400);
  };

  return (
    <section
      id={config.anchorId}
      ref={sectionRef}
      style={{
        position: 'relative',
        width: '100vw',
        marginLeft: 'calc(50% - 50vw)',
        marginRight: 'calc(50% - 50vw)',
        minHeight: '85vh',
        backgroundColor: '#040608',
        color: '#f3f4f6',
        padding: '80px 24px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      {/* Background Neon Wave Curves (matching Image 2) */}
      <CyberWaveBackground accentColor={config.accentColor} glowColor={config.glowColor} />

      {/* Main Content Grid: Left side Title + Hero Graphic | Right side Available Products */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1380px',
          width: '100%',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '48px',
          alignItems: 'center'
        }}
      >
        {/* LEFT COLUMN: Title (e.g. "GPUs") + Hardware Graphic + Specs (Exact match to Image 2!) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <div
              style={{
                display: 'inline-block',
                fontSize: '11px',
                fontWeight: '700',
                letterSpacing: '0.18em',
                color: config.accentColor,
                marginBottom: '8px',
                fontFamily: 'monospace'
              }}
            >
              // {config.badge} //
            </div>
            {/* Component Category Title (e.g. "GPUs" in clean white bold font) */}
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(36px, 5vw, 56px)',
                fontWeight: '800',
                letterSpacing: '-0.02em',
                color: '#ffffff',
                lineHeight: 1.1
              }}
            >
              {config.title}
            </h2>
            <p
              style={{
                margin: '12px 0 0 0',
                fontSize: '14px',
                lineHeight: 1.6,
                color: '#94a3b8',
                maxWidth: '480px'
              }}
            >
              {config.subtitle}
            </p>
          </div>

          {/* Actual Interactive 3D Hardware Model */}
          <Component3DViewer componentId={config.id} accentColor={config.accentColor} sectionRef={sectionRef} />

          {/* Specs Highlights Matrix */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '12px',
              maxWidth: '480px'
            }}
          >
            {config.specs.map((spec, i) => (
              <div
                key={i}
                style={{
                  padding: '10px 14px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: 'none',
                  outline: 'none',
                  borderRadius: '10px',
                  backdropFilter: 'blur(8px)'
                }}
              >
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '2px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {spec.label}
                </div>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#f8fafc' }}>
                  {spec.value}
                </div>
              </div>
            ))}
          </div>

          {/* Direct Category Link */}
          <div>
            <button
              type="button"
              onClick={() => onSelectCategory?.(config.categoryName, config.subcategoryName)}
              style={{
                backgroundColor: 'transparent',
                color: config.accentColor,
                border: `1px solid ${config.accentColor}`,
                borderRadius: '8px',
                padding: '10px 20px',
                fontSize: '13px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = config.accentColor;
                e.currentTarget.style.color = '#040608';
                e.currentTarget.style.boxShadow = `0 0 16px ${config.accentColor}`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = config.accentColor;
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <span>Explore All {config.title} in Store</span>
              <span>&rarr;</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Available Products for the corresponding component (Image 2) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <div
              style={{
                fontSize: '11px',
                fontWeight: '700',
                letterSpacing: '0.15em',
                color: '#64748b',
                marginBottom: '6px',
                textTransform: 'uppercase'
              }}
            >
              Catalog &bull; Instant Dispatch
            </div>
            {/* Header: Exactly matching the instruction in Image 2 */}
            <h3
              style={{
                margin: 0,
                fontSize: 'clamp(22px, 3vw, 30px)',
                fontWeight: '700',
                color: '#f8fafc',
                letterSpacing: '-0.01em'
              }}
            >
              Available Products for this Component
            </h3>
            <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: '#94a3b8' }}>
              Precision-tested hardware backed by warranty and zero-latency technical support.
            </p>
          </div>

          {/* Responsive Product Cards Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '18px'
            }}
          >
            {displayProducts.map((product) => {
              const isAdded = !!addedMap[product.id];

              return (
                <div
                  key={product.id}
                  style={{
                    backgroundColor: 'rgba(15, 23, 42, 0.75)',
                    border: 'none',
                    outline: 'none',
                    borderRadius: '12px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    backdropFilter: 'blur(16px)',
                    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    boxShadow: '0 10px 24px rgba(0, 0, 0, 0.4)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = `0 14px 30px rgba(0, 0, 0, 0.6), 0 0 20px ${config.glowColor}`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 10px 24px rgba(0, 0, 0, 0.4)';
                  }}
                >
                  {/* Product Visual */}
                  <Link
                    to={`/product/${product.id}`}
                    style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                  >
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: '140px',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        backgroundColor: '#0a0e17',
                        marginBottom: '12px'
                      }}
                    >
                      <img
                        src={product.imageUrl || 'https://via.placeholder.com/300'}
                        alt={product.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: 'transform 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.06)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                        }}
                      />
                    </div>

                    {/* Product Name */}
                    <h4
                      style={{
                        margin: '0 0 6px 0',
                        fontSize: '14px',
                        fontWeight: '700',
                        color: '#f8fafc',
                        lineHeight: 1.35,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {product.name}
                    </h4>
                  </Link>

                  {/* Price & Stock */}
                  <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        marginBottom: '10px'
                      }}
                    >
                      <span
                        style={{
                          fontSize: '18px',
                          fontWeight: '800',
                          color: '#ffffff',
                          fontFamily: 'monospace'
                        }}
                      >
                        ${product.price.toFixed(2)}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          color: '#22c55e',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <span
                          style={{
                            width: '5px',
                            height: '5px',
                            borderRadius: '50%',
                            backgroundColor: '#22c55e'
                          }}
                        />
                        In Stock ({product.stockQuantity || 10})
                      </span>
                    </div>

                    {/* Actions: Add to Cart + View Details */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        style={{
                          flex: 1,
                          backgroundColor: isAdded ? '#22c55e' : config.accentColor,
                          color: '#040608',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '9px 12px',
                          fontSize: '12px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          boxShadow: isAdded
                            ? '0 0 16px #22c55e'
                            : `0 4px 12px ${config.glowColor}`
                        }}
                      >
                        {isAdded ? (
                          <>
                            <span>✓</span>
                            <span>Added!</span>
                          </>
                        ) : (
                          <>
                            <span>+</span>
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>

                      <Link
                        to={`/product/${product.id}`}
                        style={{
                          textDecoration: 'none',
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          color: '#cbd5e1',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          borderRadius: '8px',
                          padding: '9px 12px',
                          fontSize: '12px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.16)';
                          e.currentTarget.style.color = '#ffffff';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                          e.currentTarget.style.color = '#cbd5e1';
                        }}
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

// Main Component: Assembled 3D PC Hero at Top + Sequential Component Inspection Sections on Scroll
export function PCDecompositionSection({
  products = [],
  onSelectCategory
}: PCDecompositionSectionProps) {
  const controlsRef = useRef<any>(null);
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredComponent, setHoveredComponent] = useState<string | null>(null);
  const [isCtrlPressed, setIsCtrlPressed] = useState(false);

  // Smoothly scroll down to a specific component's inspection section
  const scrollToAnchor = (anchorId: string) => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Track Ctrl or Meta key press state for zoom
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control' || e.key === 'Meta') {
        setIsCtrlPressed(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Control' || e.key === 'Meta') {
        setIsCtrlPressed(false);
      }
    };
    const handleBlur = () => {
      setIsCtrlPressed(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  // Intercept wheel on the 3D hero canvas:
  // ONLY zoom if Ctrl (or Meta) is pressed! Otherwise, allow smooth page scrolling!
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    const handleWheelCapture = (e: WheelEvent) => {
      const isZoomKey = e.ctrlKey || e.metaKey;
      if (controlsRef.current) {
        controlsRef.current.enableZoom = isZoomKey;
      }
    };

    container.addEventListener('wheel', handleWheelCapture, { capture: true, passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheelCapture, { capture: true });
    };
  }, []);

  // Zoom controls for the Assembly Station 3D camera
  const handleZoomIn = () => {
    if (controlsRef.current) {
      controlsRef.current.dollyIn(0.8);
      controlsRef.current.update();
    }
  };

  const handleZoomOut = () => {
    if (controlsRef.current) {
      controlsRef.current.dollyOut(0.8);
      controlsRef.current.update();
    }
  };

  const handleResetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        marginLeft: 'calc(50% - 50vw)',
        marginRight: 'calc(50% - 50vw)',
        backgroundColor: '#07090e',
        color: '#f3f4f6',
        marginTop: '-40px',
        marginBottom: '40px'
      }}
    >
      {/* ========================================================
          HERO 1: Interactive 3D Assembled PC Hero (Stationary assembled view)
          ======================================================== */}
      <section
        style={{
          position: 'relative',
          height: '88vh',
          minHeight: '620px',
          width: '100%',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        {/* Looping Ambient Tech Video Background */}
        <video
          autoPlay
          loop
          muted
          playsInline
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 0,
            opacity: 0.48,
            pointerEvents: 'none'
          }}
          src="/videos/hero-bg.mp4"
        />

        {/* Ambient Vignette & Deep Tech Gradient Overlays for High Contrast */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            background:
              'radial-gradient(circle at 30% 50%, rgba(7, 10, 16, 0.2) 0%, rgba(5, 7, 12, 0.72) 65%, #05070c 100%)',
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            background:
              'linear-gradient(90deg, rgba(5, 7, 12, 0.15) 0%, rgba(5, 7, 12, 0.5) 45%, rgba(5, 7, 12, 0.92) 80%, #05070c 100%)',
            pointerEvents: 'none'
          }}
        />

        {/* Loading Overlay */}
        <CanvasLoader />

        {/* 3D Canvas with Ctrl-Scroll Capture Container - Positioned on the Left */}
        <div
          ref={canvasContainerRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '58%',
            height: '100%',
            zIndex: 1
          }}
        >
          <Canvas
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            camera={{ position: [2.36, 0.61, 4.02], fov: 42 }}
          >
            {/* Ambient Base Light */}
            <ambientLight intensity={1.5} color="#1e293b" />

            {/* Key Light */}
            <directionalLight position={[12, 16, 12]} intensity={2.8} color="#ffffff" />

            {/* Cyan Rim Accent */}
            <directionalLight position={[-10, 6, 4]} intensity={3.5} color="#00e5ff" />

            {/* Dark Cyan Blue Backlight */}
            <pointLight position={[6, -2, -6]} intensity={2.6} color="#06b6d4" />

            {/* Top Spotlight */}
            <spotLight
              position={[2, 10, 2]}
              intensity={2.2}
              color="#e0f2fe"
              angle={0.7}
              penumbra={0.8}
            />

            {/* Front Fill Light */}
            <directionalLight position={[3, 2, 6]} intensity={2.2} color="#f8fafc" />

            {/* Internal Component Illumination */}
            <pointLight position={[1.2, 0.5, 0.6]} intensity={3.5} distance={6} color="#ffffff" />

            {/* Subtle Ground Studio Plane with soft transparency */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, 0]}>
              <planeGeometry args={[50, 50]} />
              <meshBasicMaterial color="#070a10" transparent opacity={0.6} />
            </mesh>

            {/* Interactive Orbit Controls: Centered on Assembled PC */}
            <OrbitControls
              ref={controlsRef}
              target={[0.08, -0.28, -0.05]}
              enablePan={false}
              enableZoom={isCtrlPressed}
              zoomSpeed={1.2}
              minDistance={1.6}
              maxDistance={8.5}
              rotateSpeed={0.6}
              dampingFactor={0.06}
              maxPolarAngle={Math.PI / 2 + 0.05}
              minPolarAngle={Math.PI / 5}
            />

            <Suspense fallback={null}>
              {/* Assembled Model: centered on target */}
              <PCModel
                position={[0.0, -0.15, 0.0]}
                progress={0}
                onSelectComponent={(category, subcategory) => {
                  onSelectCategory?.(category, subcategory);
                }}
                hoveredPart={hoveredComponent}
                setHoveredPart={setHoveredComponent}
              />

              {/* Interactive 3D Hotspot Badges on the Assembled PC */}
              {ASSEMBLED_HOTSPOTS.map((hotspot) => {
                const isHighlighted = hoveredComponent === hotspot.id;
                return (
                  <Html
                    key={hotspot.id}
                    position={hotspot.position}
                    center
                    distanceFactor={3.2}
                    zIndexRange={[100, 0]}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        scrollToAnchor(hotspot.targetAnchor);
                      }}
                      onMouseEnter={(e) => {
                        e.stopPropagation();
                        setHoveredComponent(hotspot.id);
                        document.body.style.cursor = 'pointer';
                      }}
                      onMouseLeave={(e) => {
                        e.stopPropagation();
                        setHoveredComponent(null);
                        document.body.style.cursor = 'auto';
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: isHighlighted ? '6px' : '4px',
                        padding: isHighlighted ? '5px 12px' : '4px 8px',
                        height: '26px',
                        backgroundColor: isHighlighted ? 'rgba(6, 12, 24, 0.96)' : 'rgba(10, 15, 26, 0.85)',
                        backdropFilter: 'blur(10px)',
                        border: isHighlighted ? '1.5px solid #00e5ff' : '1px solid rgba(0, 229, 255, 0.5)',
                        borderRadius: '999px',
                        color: isHighlighted ? '#ffffff' : '#94a3b8',
                        fontSize: '11px',
                        fontWeight: '700',
                        letterSpacing: '0.04em',
                        cursor: 'pointer',
                        boxShadow: isHighlighted
                          ? '0 0 16px rgba(0, 229, 255, 0.65), 0 4px 14px rgba(0,0,0,0.85)'
                          : '0 0 8px rgba(0, 229, 255, 0.25), 0 2px 6px rgba(0,0,0,0.6)',
                        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                        whiteSpace: 'nowrap',
                        pointerEvents: 'auto',
                        transform: isHighlighted ? 'scale(1.12)' : 'scale(1)'
                      }}
                      aria-label={`Inspect ${hotspot.categoryLabel}`}
                    >
                      <span
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor: isHighlighted ? '#00e5ff' : '#38bdf8',
                          boxShadow: '0 0 8px #00e5ff',
                          flexShrink: 0,
                          animation: 'pulseDot 1.2s infinite alternate'
                        }}
                      />
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          letterSpacing: '0.05em',
                          color: isHighlighted ? '#f8fafc' : '#cbd5e1'
                        }}
                      >
                        {isHighlighted ? hotspot.categoryLabel : hotspot.shortCode}
                      </span>
                      {isHighlighted && (
                        <span style={{ color: '#00e5ff', fontSize: '11px', fontWeight: 'bold' }}>&darr;</span>
                      )}
                    </button>
                  </Html>
                );
              })}
            </Suspense>
          </Canvas>
        </div>

        {/* Top Left 3D Orbit Tip (Over the 3D Canvas) */}
        <div
          style={{
            position: 'absolute',
            top: '28px',
            left: '32px',
            zIndex: 10,
            backgroundColor: 'rgba(10, 15, 26, 0.85)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(0, 229, 255, 0.25)',
            borderRadius: '10px',
            padding: '8px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            color: '#cbd5e1',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.5)',
            pointerEvents: 'none'
          }}
        >
          <span style={{ color: '#00e5ff' }}>✦</span>
          <span>Drag to Rotate &bull; <strong>Ctrl + Scroll</strong> or [+/-] to Zoom</span>
        </div>

        {/* 3D Camera Controls Dock (Zoom In, Zoom Out, Reset - Positioned on the Left) */}
        <div
          style={{
            position: 'absolute',
            top: '74px',
            left: '32px',
            zIndex: 15,
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            backgroundColor: 'rgba(10, 15, 26, 0.88)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(0, 229, 255, 0.25)',
            borderRadius: '12px',
            padding: '8px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6), 0 0 16px rgba(0, 229, 255, 0.15)'
          }}
        >
          {/* Zoom In Button */}
          <button
            type="button"
            onClick={handleZoomIn}
            title="Zoom In (or Ctrl + Scroll Up)"
            aria-label="Zoom In"
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              color: '#00e5ff',
              fontSize: '20px',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 229, 255, 0.2)';
              e.currentTarget.style.borderColor = '#00e5ff';
              e.currentTarget.style.boxShadow = '0 0 12px rgba(0, 229, 255, 0.5)';
              e.currentTarget.style.transform = 'scale(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            +
          </button>

          {/* Zoom Out Button */}
          <button
            type="button"
            onClick={handleZoomOut}
            title="Zoom Out (or Ctrl + Scroll Down)"
            aria-label="Zoom Out"
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              color: '#00e5ff',
              fontSize: '20px',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 229, 255, 0.2)';
              e.currentTarget.style.borderColor = '#00e5ff';
              e.currentTarget.style.boxShadow = '0 0 12px rgba(0, 229, 255, 0.5)';
              e.currentTarget.style.transform = 'scale(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            &minus;
          </button>

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.1)', margin: '2px 0' }} />

          {/* Reset View Button */}
          <button
            type="button"
            onClick={handleResetCamera}
            title="Reset Camera View (Centered Zoom)"
            aria-label="Reset Camera View"
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              color: '#94a3b8',
              fontSize: '16px',
              cursor: 'pointer',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 229, 255, 0.15)';
              e.currentTarget.style.borderColor = '#00e5ff';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.boxShadow = '0 0 12px rgba(0, 229, 255, 0.4)';
              e.currentTarget.style.transform = 'scale(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.color = '#94a3b8';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            &#x21bb;
          </button>
        </div>

        {/* Right Side: Build your PC Headline & Configurator Card */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            transform: 'translateY(-50%)',
            right: '48px',
            width: '450px',
            maxWidth: 'calc(42% - 24px)',
            zIndex: 10,
            pointerEvents: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}
        >
          {/* Heading */}
          <h1
            style={{
              margin: 0,
              fontSize: '38px',
              fontWeight: '900',
              letterSpacing: '-0.025em',
              color: '#ffffff',
              lineHeight: 1.15,
              textShadow: '0 4px 24px rgba(0,0,0,0.9), 0 0 30px rgba(0, 229, 255, 0.25)'
            }}
          >
            Build your PC
          </h1>

          {/* Subtitle */}
          <p
            style={{
              margin: 0,
              fontSize: '15px',
              color: '#94a3b8',
              lineHeight: 1.6,
              textShadow: '0 2px 10px rgba(0,0,0,0.85)'
            }}
          >
            Explore the latest PC components
          </p>

          {/* Key Specs Card */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '10px',
              backgroundColor: 'rgba(10, 15, 26, 0.78)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '14px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.45)'
            }}
          >
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>CHASSIS FORM</div>
              <div style={{ fontSize: '13px', color: '#f1f5f9', fontWeight: 700, marginTop: '2px' }}>Custom E-ATX Dual Chamber</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>COOLING LOOP</div>
              <div style={{ fontSize: '13px', color: '#38bdf8', fontWeight: 700, marginTop: '2px' }}>360mm Liquid AIO Loop</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>GRAPHICS ARCHITECTURE</div>
              <div style={{ fontSize: '13px', color: '#06b6d4', fontWeight: 700, marginTop: '2px' }}>RTX 4090 24GB GDDR6X</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>SYSTEM MEMORY</div>
              <div style={{ fontSize: '13px', color: '#2ec27e', fontWeight: 700, marginTop: '2px' }}>64GB DDR5 6400MHz</div>
            </div>
          </div>

          {/* Action Button: Scroll down to inspect individual components */}
          <button
            type="button"
            onClick={() => scrollToAnchor('inspect-gpu')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 24px',
              backgroundColor: '#00e5ff',
              border: 'none',
              borderRadius: '10px',
              color: '#05070c',
              fontSize: '14px',
              fontWeight: '800',
              cursor: 'pointer',
              letterSpacing: '0.02em',
              boxShadow: '0 8px 24px rgba(0, 229, 255, 0.35)',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              width: 'fit-content'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#38bdf8';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 12px 30px rgba(0, 229, 255, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#00e5ff';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 229, 255, 0.35)';
            }}
          >
            <span>Explore Components</span>
            <span style={{ fontSize: '16px' }}>&darr;</span>
          </button>
        </div>

        {/* Bottom Quick-Jump Anchor Bar & Scroll Indicator */}
        <div
          style={{
            position: 'absolute',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            maxWidth: 'calc(100vw - 32px)'
          }}
        >
          {/* Quick-Jump Component Pill Chips */}
          <nav
            aria-label="Component inspection jumps"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(10, 15, 26, 0.88)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '999px',
              padding: '6px 10px',
              boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
              overflowX: 'auto',
              maxWidth: '100%'
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: '700',
                color: '#64748b',
                padding: '0 6px 0 10px',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap'
              }}
            >
              INSPECT:
            </span>
            {INSPECTION_CONFIGS.map((comp) => (
              <button
                key={comp.id}
                type="button"
                onClick={() => scrollToAnchor(comp.anchorId)}
                style={{
                  backgroundColor: 'transparent',
                  color: '#94a3b8',
                  border: '1px solid transparent',
                  borderRadius: '999px',
                  padding: '7px 13px',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = comp.accentColor;
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.borderColor = comp.accentColor;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#94a3b8';
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }}
              >
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: comp.accentColor
                  }}
                />
                <span>{comp.title}</span>
              </button>
            ))}
          </nav>

          {/* Animated Scroll Down Indicator */}
          <button
            type="button"
            onClick={() => scrollToAnchor('inspect-gpu')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              letterSpacing: '0.06em',
              animation: 'bounceIndicator 2s infinite'
            }}
          >
            <span>SCROLL TO INSPECT COMPONENTS</span>
            <span style={{ color: '#00e5ff', fontSize: '14px' }}>&darr;</span>
          </button>
        </div>
      </section>

      {/* ========================================================
          COMPONENT INSPECTION ON SCROLL:
          Inspect each component one at a time matching Image 2
          ======================================================== */}
      {INSPECTION_CONFIGS.map((config) => (
        <SingleComponentSection
          key={config.id}
          config={config}
          allProducts={products}
          onSelectCategory={onSelectCategory}
        />
      ))}

      <style>{`
        @keyframes pulseDot {
          from { opacity: 0.4; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1.15); }
        }
        @keyframes bounceIndicator {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(6px); }
          60% { transform: translateY(3px); }
        }
      `}</style>
    </div>
  );
}
