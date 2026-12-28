
import React, { useRef, useEffect, useState, useMemo } from 'react';
import { ProjectState, LayoutView, ArmorStyle, AnatomicalNodes } from '../types';
import { FAB_COLORS } from '../constants';

interface Props { project: ProjectState; }

const STROKE_WEIGHTS = {
  CUT: 2.5,
  HEM: 1.5,
  BEAD: 2.0,
  CONSTRUCTION: 0.6,
  AXIAL: 1.0,
  DETAIL: 0.4
};

// Precise Zoological Calibration Landmarks
const DEFAULT_LANDMARKS: any = {
  nose: { x: -330, y: -65, label: 'RHINARIUM' },
  muzzle: { x: -300, y: -60, label: 'MAXILLA' },
  eye: { x: -285, y: -95, label: 'ORBIT' },
  ear_base: { x: -260, y: -120, label: 'AURICULAR_BASE' },
  ear_tip: { x: -245, y: -175, label: 'PINNA_APEX' },
  head: { x: -250, y: -110, label: 'CRANIUM' },
  neck_base: { x: -170, y: -50, label: 'CERVICAL_C7' },
  withers: { x: -110, y: -45, label: 'SCAPULAR_SPINE' },
  elbow: { x: -150, y: 120, label: 'OLECRANON' },
  chest_deep: { x: -95, y: 135, label: 'STERNUM' },
  flank_tuck: { x: 40, y: 105, label: 'ABDOMINAL_L3' },
  stifle: { x: 135, y: 125, label: 'GENUAL' },
  hock: { x: 215, y: 195, label: 'TARSAL' },
  rump: { x: 240, y: 45, label: 'SACRAL' },
  tail_base: { x: 275, y: 35, label: 'COCCYGEAL_BASE' },
  tail_mid: { x: 340, y: -80, label: 'CAUDAL_DISTAL' },
  tail_tip: { x: 300, y: -160, label: 'CAUDAL_APEX' }
};

const getPartPaths = (partId: string) => {
  const basePaths: any = {
    'HD-03': { dock: 'head', ghost: [[-45, 20], [-25, -55], [45, -65], [85, -20], [80, 55], [20, 50]] },
    'NK-02A': { dock: 'neck_base', ghost: [[-40, -50], [40, -50], [60, 30], [40, 85], [-40, 85], [-60, 30]] },
    'FR-01A': { dock: 'chest_deep', ghost: [[-110, -130], [110, -130], [140, 20], [110, 140], [-110, 140], [-140, 20]] },
    'SH-04L/R': { dock: 'withers', ghost: [[-65, 20], [-65, -55], [65, -55], [65, 20], [60, 60], [-60, 60]] },
    'FL-05': { dock: 'flank_tuck', ghost: [[-100, -55], [100, -55], [125, 55], [100, 125], [-100, 125], [-125, 55]] },
    'BK-01B': { dock: 'rump', ghost: [[-80, -45], [80, -45], [100, 45], [80, 115], [-80, 115], [-100, 45]] },
    'SB-06': { dock: 'hock', ghost: [[-30, 0], [30, 0], [35, 40], [0, 65], [-35, 40]] }
  };
  return basePaths[partId] || basePaths['FR-01A'];
};

export const BlueprintRenderer: React.FC<Props> = ({ project }) => {
  const { activePartId, activeView, petName, anatomicalNodes, measurements } = project;
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [hoveredLandmark, setHoveredLandmark] = useState<string | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setDimensions({ width: entry.contentRect.width, height: entry.contentRect.height });
      }
    });
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const nodes = useMemo(() => {
    if (anatomicalNodes) {
      const scaled: any = {};
      Object.entries(anatomicalNodes).forEach(([key, val]) => {
        const pos = val as { x?: number; y?: number } | null;
        if (!pos || typeof pos.x !== 'number' || typeof pos.y !== 'number') return;
        scaled[key] = {
          x: (pos.x - 500) * 0.82,
          y: (pos.y - 500) * 0.82,
          label: DEFAULT_LANDMARKS[key]?.label || key.toUpperCase()
        };
      });
      return scaled as any;
    }
    return DEFAULT_LANDMARKS;
  }, [anatomicalNodes]);

  const origin = { x: dimensions.width / 2, y: dimensions.height / 2 };
  const viewScale = Math.min(dimensions.width / 1000, dimensions.height / 800) * 0.98;
  const paths = getPartPaths(activePartId);

  const partScaleFactor = useMemo(() => {
    const baseGirth = 16;
    return (measurements.chestGirth / baseGirth) * 0.98;
  }, [measurements.chestGirth]);

  const renderDefinitions = () => (
    <defs>
      <filter id="glow">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="strongGlow">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(79, 70, 229, 0.15)" strokeWidth="1" />
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(79, 70, 229, 0.05)" strokeWidth="0.5" />
      </pattern>
    </defs>
  );

  const renderGhostView = () => {
    const dock = (nodes as any)[paths.dock] || { x: 0, y: 0 };
    
    return (
      <g transform={`translate(${origin.x}, ${origin.y}) scale(${viewScale})`}>
        {renderDefinitions()}
        
        {/* Workspace Blueprint Infrastructure */}
        <rect x="-495" y="-395" width="990" height="790" fill="url(#grid)" />
        <rect x="-495" y="-395" width="990" height="790" fill="none" stroke="rgba(79, 70, 229, 0.2)" strokeWidth="1.5" />

        {/* Biometric Landmark Nodes */}
        {Object.entries(nodes).map(([key, pos]: [string, any]) => (
          <g 
            key={key} 
            transform={`translate(${pos.x}, ${pos.y})`}
            onMouseEnter={() => setHoveredLandmark(key)}
            onMouseLeave={() => setHoveredLandmark(null)}
            className="cursor-crosshair"
          >
            <circle 
              r={paths.dock === key ? "8" : "4.5"} 
              fill={paths.dock === key ? FAB_COLORS.CUT : (hoveredLandmark === key ? "#818cf8" : "#4f46e5")} 
              filter={hoveredLandmark === key || paths.dock === key ? 'url(#glow)' : 'none'} 
              className="transition-all duration-300"
            />
            {paths.dock === key && (
              <g>
                <circle r="18" fill="none" stroke={FAB_COLORS.CUT} strokeWidth="1" strokeDasharray="4 2" className="animate-[spin_10s_linear_infinite]" />
                <path d="M -22,0 L 22,0 M 0,-22 L 0,22" stroke={FAB_COLORS.CUT} strokeWidth="0.8" opacity="0.6" />
              </g>
            )}
            {hoveredLandmark === key && (
              <g transform="translate(18, -18)">
                <rect width="130" height="24" fill="#0f172a" stroke="#4f46e5" strokeWidth="1.2" />
                <text x="8" y="17" className="text-[11px] mono fill-indigo-400 font-black uppercase tracking-tighter">{pos.label}</text>
              </g>
            )}
          </g>
        ))}

        {/* Active Armor Projection Overlay */}
        <g transform={`translate(${dock.x}, ${dock.y}) scale(${partScaleFactor})`}>
          {/* Thick Primary Shell with Material Glow */}
          <path 
            d={`M ${paths.ghost.map((p: any) => p.join(',')).join(' L ')} Z`}
            fill="rgba(34, 197, 94, 0.1)" 
            stroke={FAB_COLORS.CUT} 
            strokeWidth={STROKE_WEIGHTS.CUT / partScaleFactor} 
            filter="url(#strongGlow)"
            className="animate-pulse"
          />
          
          {/* Edge Thickness Cue (Double-stroke to simulate sheet metal gauge) */}
          <path 
            d={`M ${paths.ghost.map((p: any) => (p[0] + 4) + ',' + (p[1] + 4)).join(' L ')} Z`}
            fill="none" 
            stroke="rgba(0,0,0,0.6)" 
            strokeWidth={1.2 / partScaleFactor} 
            strokeDasharray="2 2"
          />

          {/* Gothic Structural Fluting (Reinforcement Ribs) */}
          <g stroke="rgba(34, 197, 94, 0.4)" strokeWidth={1.5 / partScaleFactor} strokeLinecap="round" fill="none">
            <path d="M -40,-40 Q 0,0 -40,40" />
            <path d="M 0,-50 Q 40,0 0,50" />
            <path d="M 40,-40 Q 80,0 40,40" />
          </g>

          {/* Drafting Annotation Callout */}
          <g transform={`translate(0, -130)`}>
            <line x1="0" y1="0" x2="60" y2="-60" stroke={FAB_COLORS.CUT} strokeWidth="1.5" />
            <g transform="translate(60, -60)">
               <rect x="0" y="-22" width="120" height="28" fill={FAB_COLORS.CUT} />
               <text x="10" y="3" className="text-[14px] mono fill-slate-950 font-black uppercase tracking-widest leading-none">{activePartId}</text>
            </g>
          </g>
        </g>

        {/* Technical Specification Callouts */}
        <g transform="translate(-480, -370)">
          <text className="text-[22px] mono fill-white font-black uppercase tracking-tighter">AEGIS_SUITE // SYSTEM_V0.0.3</text>
          <text y="24" className="text-[10px] mono fill-slate-500 font-bold uppercase tracking-[0.4em]">LANDMARK_REGISTRATION_ACTIVE</text>
        </g>

        {/* Footer Technical Metadata */}
        <g transform="translate(-480, 375)">
          <text className="text-[14px] mono fill-slate-300 font-black uppercase tracking-wider italic">UNIT: {petName.toUpperCase()}_ANALYTICS</text>
          <text y="18" className="text-[10px] mono fill-indigo-500 font-black uppercase tracking-tighter">
            {anatomicalNodes ? 'SKELETAL_ALGORITHM: VERIFIED_LANDMARKS' : 'SIMULATION_MODE: ESTIMATED_GRID'}
          </text>
          <text y="32" className="text-[9px] mono fill-slate-600 uppercase font-bold tracking-widest">
            SCALE: 1:{(1/viewScale).toFixed(2)} | THRESHOLD: 0.0125" | MATERIAL: {project.settings.materialType} {project.gauge}G
          </text>
        </g>
      </g>
    );
  };

  const renderFlatPattern = () => {
    const patternScale = viewScale * 1.8;
    return (
      <g transform={`translate(${origin.x}, ${origin.y}) scale(${patternScale})`}>
        {renderDefinitions()}
        <rect x="-220" y="-220" width="440" height="440" fill="url(#grid)" />
        <rect x="-220" y="-220" width="440" height="440" fill="none" stroke="rgba(79, 70, 229, 0.2)" strokeWidth="2" />
        
        <g transform={`scale(${partScaleFactor})`}>
          {/* Main Cutting Boundary */}
          <path 
            d={`M ${paths.ghost.map((p: any) => p.join(',')).join(' L ')} Z`}
            fill="none" 
            stroke={FAB_COLORS.CUT} 
            strokeWidth={STROKE_WEIGHTS.CUT / (patternScale * partScaleFactor)}
          />
          {/* Internal Safety Margin (Hem Line) */}
          <path 
            d={`M ${paths.ghost.map((p: any) => (p[0] * 0.94 + ',' + p[1] * 0.94)).join(' L ')} Z`}
            fill="none" 
            stroke={FAB_COLORS.HEM} 
            strokeWidth={1.2 / (patternScale * partScaleFactor)} 
            strokeDasharray="4 4"
          />
          {/* Structural Stiffening Beads */}
          <g stroke={FAB_COLORS.BEAD} strokeWidth={1 / (patternScale * partScaleFactor)} opacity="0.6">
            <line x1="-20" y1="-40" x2="-20" y2="40" />
            <line x1="0" y1="-45" x2="0" y2="45" />
            <line x1="20" y1="-40" x2="20" y2="40" />
          </g>
        </g>

        <g transform="translate(-210, -195)">
          <text className="text-[14px] mono fill-slate-300 font-black uppercase tracking-tight">PART_MANIFEST: {activePartId}</text>
          <text y="18" className="text-[10px] mono fill-orange-500 font-black uppercase">NOTE: 0.1875" RADIUS SAFETY HEM REQUIRED</text>
          <text y="32" className="text-[10px] mono fill-indigo-400 font-black uppercase">SPEC: {project.settings.materialType} // {project.gauge}G SHEET</text>
        </g>
      </g>
    );
  };

  return (
    <div ref={containerRef} className="w-full h-full bg-[#020617] relative overflow-hidden flex items-center justify-center border border-slate-800 shadow-inner">
      <svg width={dimensions.width} height={dimensions.height} viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}>
        {activeView === LayoutView.PATTERN ? renderFlatPattern() : renderGhostView()}
      </svg>
    </div>
  );
};
