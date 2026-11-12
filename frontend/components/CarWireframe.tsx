import React, { useState } from 'react';
import { PanelAuditState, PanelCondition } from '../lib/api';

interface CarWireframeProps {
  panels: PanelAuditState;
  onPanelChange: (panelId: string, condition: PanelCondition) => void;
}

interface PanelMetadata {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
  path?: string;
  labelX: number;
  labelY: number;
}

const PANELS_META: PanelMetadata[] = [
  // Front Bumper
  { id: 'front_bumper', name: 'Front Bumper', x: 70, y: 20, width: 160, height: 35, rx: 12, labelX: 150, labelY: 42 },
  // Bonnet / Hood
  { id: 'bonnet', name: 'Bonnet / Hood', x: 80, y: 65, width: 140, height: 95, rx: 14, labelX: 150, labelY: 115 },
  // Fenders
  { id: 'front_left_fender', name: 'FL Fender', x: 30, y: 65, width: 42, height: 90, rx: 8, labelX: 51, labelY: 112 },
  { id: 'front_right_fender', name: 'FR Fender', x: 228, y: 65, width: 42, height: 90, rx: 8, labelX: 249, labelY: 112 },
  // Pillars
  { id: 'left_pillar', name: 'Left Pillar', x: 42, y: 165, width: 28, height: 190, rx: 6, labelX: 56, labelY: 260 },
  { id: 'right_pillar', name: 'Right Pillar', x: 230, y: 165, width: 28, height: 190, rx: 6, labelX: 244, labelY: 260 },
  // Doors
  { id: 'front_left_door', name: 'FL Door', x: 20, y: 165, width: 20, height: 90, rx: 4, labelX: 30, labelY: 210 },
  { id: 'rear_left_door', name: 'RL Door', x: 20, y: 265, width: 20, height: 90, rx: 4, labelX: 30, labelY: 310 },
  { id: 'front_right_door', name: 'FR Door', x: 260, y: 165, width: 20, height: 90, rx: 4, labelX: 270, labelY: 210 },
  { id: 'rear_right_door', name: 'RR Door', x: 260, y: 265, width: 20, height: 90, rx: 4, labelX: 270, labelY: 310 },
  // Roof
  { id: 'roof', name: 'Roof Panel', x: 78, y: 170, width: 144, height: 185, rx: 16, labelX: 150, labelY: 265 },
  // Rear Quarters / Fenders
  { id: 'rear_left_fender', name: 'RL Fender', x: 30, y: 365, width: 42, height: 90, rx: 8, labelX: 51, labelY: 412 },
  { id: 'rear_right_fender', name: 'RR Fender', x: 228, y: 365, width: 42, height: 90, rx: 8, labelX: 249, labelY: 412 },
  // Trunk
  { id: 'trunk', name: 'Trunk / Boot', x: 80, y: 365, width: 140, height: 90, rx: 12, labelX: 150, labelY: 412 },
  // Rear Bumper
  { id: 'rear_bumper', name: 'Rear Bumper', x: 70, y: 465, width: 160, height: 35, rx: 12, labelX: 150, labelY: 487 },
];

const CONDITION_COLORS: Record<PanelCondition, { fill: string; stroke: string; text: string; badge: string }> = {
  genuine: {
    fill: 'rgba(16, 185, 129, 0.20)',
    stroke: '#10b981',
    text: '#34d399',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
  },
  touchup_no_putty: {
    fill: 'rgba(245, 158, 11, 0.35)',
    stroke: '#f59e0b',
    text: '#fbbf24',
    badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30'
  },
  touchup_with_putty: {
    fill: 'rgba(249, 115, 22, 0.45)',
    stroke: '#f97316',
    text: '#fb923c',
    badge: 'bg-orange-500/10 text-orange-400 border-orange-500/30'
  },
  replaced: {
    fill: 'rgba(239, 68, 68, 0.50)',
    stroke: '#ef4444',
    text: '#f87171',
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
  }
};

export const CarWireframe: React.FC<CarWireframeProps> = ({ panels, onPanelChange }) => {
  const [activePanelId, setActivePanelId] = useState<string | null>('bonnet');

  const activePanelMeta = PANELS_META.find(p => p.id === activePanelId);
  const activeCondition = activePanelId ? (panels[activePanelId] || 'genuine') : 'genuine';

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-center justify-center p-6 bg-slate-900/40 backdrop-blur-xl rounded-2xl border border-slate-800">
      
      {/* Interactive Top-down SVG Graphic */}
      <div className="relative flex justify-center items-center w-full max-w-[340px]">
        <svg
          viewBox="0 0 300 520"
          className="w-full h-auto drop-shadow-2xl select-none"
        >
          {/* Car Chassis Silhouette Background */}
          <path
            d="M 60 40 C 60 10, 240 10, 240 40 L 260 90 L 275 180 L 275 360 L 260 460 L 235 500 C 200 515, 100 515, 65 500 L 40 460 L 25 360 L 25 180 L 40 90 Z"
            fill="#090d16"
            stroke="#1e293b"
            strokeWidth="3"
          />

          {/* Windshield & Rear Window outlines */}
          <path d="M 75 160 Q 150 145 225 160" stroke="#334155" strokeWidth="2" fill="none" />
          <path d="M 75 360 Q 150 370 225 360" stroke="#334155" strokeWidth="2" fill="none" />

          {/* 15 Clickable Body Panels */}
          {PANELS_META.map(p => {
            const cond = panels[p.id] || 'genuine';
            const colors = CONDITION_COLORS[cond];
            const isSelected = activePanelId === p.id;

            return (
              <g
                key={p.id}
                onClick={() => setActivePanelId(p.id)}
                className="cursor-pointer transition-transform duration-200 hover:opacity-90"
              >
                <rect
                  x={p.x}
                  y={p.y}
                  width={p.width}
                  height={p.height}
                  rx={p.rx || 8}
                  fill={colors.fill}
                  stroke={isSelected ? '#60a5fa' : colors.stroke}
                  strokeWidth={isSelected ? '3' : '1.5'}
                  className="transition-colors duration-200"
                />
                <text
                  x={p.labelX}
                  y={p.labelY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="9"
                  fontWeight="600"
                  fill={isSelected ? '#ffffff' : colors.text}
                  pointerEvents="none"
                >
                  {p.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Floating Apple-Style Popover / Inspection Control */}
      <div className="w-full lg:max-w-xs flex flex-col gap-4">
        {activePanelMeta ? (
          <div className="p-5 rounded-xl bg-slate-800/80 backdrop-blur-xl border border-slate-700 shadow-xl">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">Selected Zone</span>
            <h4 className="text-xl font-bold text-white mt-1 mb-2">{activePanelMeta.name}</h4>
            <p className="text-xs text-slate-400 mb-4">
              Select the measured condition of this panel based on paint thickness and repair inspection.
            </p>

            <div className="flex flex-col gap-2">
              {[
                { key: 'genuine', label: 'Genuine Paint', sub: 'Original factory coat', badge: 'bg-emerald-500/20 text-emerald-300' },
                { key: 'touchup_no_putty', label: 'Touch-up Spray', sub: 'Cosmetic respray, no putty', badge: 'bg-amber-500/20 text-amber-300' },
                { key: 'touchup_with_putty', label: 'Poteen / Putty', sub: 'Dent repaired with body filler', badge: 'bg-orange-500/20 text-orange-300' },
                { key: 'replaced', label: 'Replaced Panel', sub: 'Crush replacement part', badge: 'bg-rose-500/20 text-rose-300' },
              ].map(opt => {
                const isCurrent = activeCondition === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onPanelChange(activePanelMeta.id, opt.key as PanelCondition)}
                    className={`flex items-center justify-between p-3 rounded-lg text-left transition-all duration-150 border ${
                      isCurrent
                        ? 'border-blue-500 bg-blue-500/10 shadow-lg'
                        : 'border-slate-700 bg-slate-800/50 hover:bg-slate-700/50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">{opt.label}</div>
                      <div className="text-xs text-slate-400">{opt.sub}</div>
                    </div>
                    {isCurrent && (
                      <span className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-slate-500 text-sm">
            Click any body panel on the car graphic to inspect and assign condition.
          </div>
        )}

        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500" /> Genuine</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-amber-500/30 border border-amber-500" /> Touch-up</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-orange-500/30 border border-orange-500" /> Putty / Filler</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-rose-500/30 border border-rose-500" /> Replaced</div>
        </div>
      </div>

    </div>
  );
};

