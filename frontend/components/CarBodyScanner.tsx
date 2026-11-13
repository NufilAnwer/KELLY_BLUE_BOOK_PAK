'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useValuationStore, ConditionType } from '../lib/store';
import { ShieldCheck, Paintbrush, AlertTriangle, RefreshCw, X, Check, Layers, ChevronDown } from 'lucide-react';

export interface PanelDefinition {
  id: string;
  name: string;
  backendKey: string;
  d: string;
  anchorX: number;
  anchorY: number;
  category: 'Front' | 'Cabin' | 'Rear' | 'Structure';
  thickness: string;
}

export const AUDIT_PANELS: PanelDefinition[] = [
  {
    id: 'front_bumper',
    backendKey: 'front_bumper',
    name: 'Front Bumper',
    category: 'Front',
    thickness: 'Plastic / Paint',
    d: 'M 240,180 C 330,110 670,110 760,180 C 785,200 790,230 765,245 C 670,220 330,220 235,245 C 210,230 215,200 240,180 Z',
    anchorX: 50,
    anchorY: 10,
  },
  {
    id: 'hood',
    backendKey: 'bonnet',
    name: 'Hood / Bonnet',
    category: 'Front',
    thickness: '105 µm',
    d: 'M 260,255 C 340,240 660,240 740,255 L 720,620 C 650,640 350,640 280,620 Z',
    anchorX: 50,
    anchorY: 22,
  },
  {
    id: 'front_left_fender',
    backendKey: 'front_left_fender',
    name: 'Front Left Fender',
    category: 'Front',
    thickness: '95 µm',
    d: 'M 230,250 L 260,255 L 280,620 L 205,620 C 190,520 185,380 230,250 Z',
    anchorX: 23,
    anchorY: 22,
  },
  {
    id: 'front_right_fender',
    backendKey: 'front_right_fender',
    name: 'Front Right Fender',
    category: 'Front',
    thickness: '98 µm',
    d: 'M 770,250 L 740,255 L 720,620 L 795,620 C 810,520 815,380 770,250 Z',
    anchorX: 77,
    anchorY: 22,
  },
  {
    id: 'left_pillar',
    backendKey: 'left_side_quarter_panel',
    name: 'Left Inner Apron & Pillar',
    category: 'Structure',
    thickness: 'Structural Core',
    d: 'M 285,630 L 340,640 L 325,1380 L 280,1370 Z',
    anchorX: 30,
    anchorY: 50,
  },
  {
    id: 'right_pillar',
    backendKey: 'right_side_quarter_panel',
    name: 'Right Inner Apron & Pillar',
    category: 'Structure',
    thickness: 'Structural Core',
    d: 'M 715,630 L 660,640 L 675,1380 L 720,1370 Z',
    anchorX: 70,
    anchorY: 50,
  },
  {
    id: 'front_left_door',
    backendKey: 'front_left_door',
    name: 'Front Left Door (Driver)',
    category: 'Cabin',
    thickness: '100 µm',
    d: 'M 205,630 L 275,635 L 275,1000 L 195,995 C 192,870 195,740 205,630 Z',
    anchorX: 22,
    anchorY: 41,
  },
  {
    id: 'front_right_door',
    backendKey: 'front_right_door',
    name: 'Front Right Door',
    category: 'Cabin',
    thickness: '98 µm',
    d: 'M 795,630 L 725,635 L 725,1000 L 805,995 C 808,870 805,740 795,630 Z',
    anchorX: 78,
    anchorY: 41,
  },
  {
    id: 'rear_left_door',
    backendKey: 'rear_left_door',
    name: 'Rear Left Door',
    category: 'Cabin',
    thickness: '102 µm',
    d: 'M 195,1010 L 275,1010 L 275,1370 L 205,1370 C 198,1250 196,1130 195,1010 Z',
    anchorX: 22,
    anchorY: 59,
  },
  {
    id: 'rear_right_door',
    backendKey: 'rear_right_door',
    name: 'Rear Right Door',
    category: 'Cabin',
    thickness: '101 µm',
    d: 'M 805,1010 L 725,1010 L 725,1370 L 795,1370 C 802,1250 804,1130 805,1010 Z',
    anchorX: 78,
    anchorY: 59,
  },
  {
    id: 'roof',
    backendKey: 'roof',
    name: 'Roof Panel (Chhat)',
    category: 'Cabin',
    thickness: '90 µm',
    d: 'M 350,650 C 450,640 550,640 650,650 L 665,1370 C 550,1380 450,1380 335,1370 Z',
    anchorX: 50,
    anchorY: 50,
  },
  {
    id: 'rear_left_fender',
    backendKey: 'rear_left_fender',
    name: 'Rear Left Quarter',
    category: 'Rear',
    thickness: '103 µm',
    d: 'M 205,1380 L 275,1380 L 290,1750 L 235,1740 C 205,1640 198,1500 205,1380 Z',
    anchorX: 24,
    anchorY: 78,
  },
  {
    id: 'rear_right_fender',
    backendKey: 'rear_right_fender',
    name: 'Rear Right Quarter',
    category: 'Rear',
    thickness: '102 µm',
    d: 'M 795,1380 L 725,1380 L 710,1750 L 765,1740 C 795,1640 802,1500 795,1380 Z',
    anchorX: 76,
    anchorY: 78,
  },
  {
    id: 'trunk',
    backendKey: 'trunk',
    name: 'Trunk / Boot (Diggi)',
    category: 'Rear',
    thickness: '96 µm',
    d: 'M 300,1385 C 420,1395 580,1395 700,1385 L 685,1760 C 580,1775 420,1775 315,1760 Z',
    anchorX: 50,
    anchorY: 79,
  },
  {
    id: 'rear_bumper',
    backendKey: 'rear_bumper',
    name: 'Rear Bumper',
    category: 'Rear',
    thickness: 'Plastic / Paint',
    d: 'M 240,1770 C 340,1785 660,1785 760,1770 C 780,1800 780,1835 750,1865 C 650,1890 350,1890 250,1865 C 220,1835 220,1800 240,1770 Z',
    anchorX: 50,
    anchorY: 92,
  },
];

export const CONDITION_CONFIG: Record<
  ConditionType,
  {
    fill: string;
    stroke: string;
    glow: string;
    label: string;
    sublabel: string;
    depreciation: string;
    dot: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  Genuine: {
    fill: 'rgba(48, 209, 88, 0.22)',
    stroke: '#16a34a',
    glow: 'rgba(22, 163, 74, 0.4)',
    label: 'Original Paint',
    sublabel: 'Factory coat (<120µm)',
    depreciation: '0% impact',
    dot: 'bg-emerald-600',
    badgeBg: 'bg-emerald-50 border-emerald-200',
    badgeText: 'text-emerald-700',
  },
  'Touch-up': {
    fill: 'rgba(234, 179, 8, 0.35)',
    stroke: '#ca8a04',
    glow: 'rgba(202, 138, 4, 0.5)',
    label: 'Shower / Repainted',
    sublabel: 'Cosmetic touchup without filler (130-180µm)',
    depreciation: '-2% to -4%',
    dot: 'bg-amber-500',
    badgeBg: 'bg-amber-50 border-amber-200',
    badgeText: 'text-amber-800',
  },
  Poteen: {
    fill: 'rgba(249, 115, 22, 0.45)',
    stroke: '#ea580c',
    glow: 'rgba(234, 88, 12, 0.6)',
    label: 'Putty Applied (Poteen / Bondon)',
    sublabel: 'Body filler detected (>250µm)',
    depreciation: '-6% to -10%',
    dot: 'bg-orange-500',
    badgeBg: 'bg-orange-50 border-orange-200',
    badgeText: 'text-orange-800',
  },
  Replaced: {
    fill: 'rgba(239, 68, 68, 0.50)',
    stroke: '#dc2626',
    glow: 'rgba(220, 38, 38, 0.7)',
    label: 'Replaced Panel',
    sublabel: 'OEM / Kabli replacement piece',
    depreciation: '-12% to -18%',
    dot: 'bg-rose-600',
    badgeBg: 'bg-rose-50 border-rose-200',
    badgeText: 'text-rose-800',
  },
};

const NEXT_CONDITION_MAP: Record<ConditionType, ConditionType> = {
  Genuine: 'Touch-up',
  'Touch-up': 'Poteen',
  Poteen: 'Replaced',
  Replaced: 'Genuine',
};

export const CarBodyScanner: React.FC = () => {
  const { panelConditions, setPanelCondition, setField } = useValuationStore();
  const [hoveredPanelId, setHoveredPanelId] = useState<string | null>(null);
  const [activePopover, setActivePopover] = useState<{
    panelId: string;
    x: number;
    y: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const handlePanelClick = (panel: PanelDefinition, e: React.MouseEvent) => {
    e.stopPropagation();
    const current = panelConditions[panel.id] || 'Genuine';
    const nextCond = NEXT_CONDITION_MAP[current];
    setPanelCondition(panel.id, nextCond);

    setActivePopover({
      panelId: panel.id,
      x: panel.anchorX,
      y: panel.anchorY,
    });
  };

  const closePopover = () => setActivePopover(null);
  const activePanelDef = AUDIT_PANELS.find((p) => p.id === activePopover?.panelId);

  const counts = Object.values(panelConditions).reduce(
    (acc, val) => {
      acc[val] = (acc[val] || 0) + 1;
      return acc;
    },
    { Genuine: 0, 'Touch-up': 0, Poteen: 0, Replaced: 0 } as Record<ConditionType, number>,
  );

  const applyPreset = (preset: 'genuine' | 'touchup' | 'showered' | 'putty') => {
    const updated: Record<string, ConditionType> = {};
    AUDIT_PANELS.forEach((p) => {
      if (preset === 'genuine') {
        updated[p.id] = 'Genuine';
      } else if (preset === 'touchup') {
        if (p.id === 'front_bumper' || p.id === 'rear_bumper' || p.id === 'front_left_fender') {
          updated[p.id] = 'Touch-up';
        } else {
          updated[p.id] = 'Genuine';
        }
      } else if (preset === 'showered') {
        if (p.id.includes('door') || p.id.includes('fender')) {
          updated[p.id] = 'Touch-up';
        } else {
          updated[p.id] = 'Genuine';
        }
      } else if (preset === 'putty') {
        if (p.id === 'rear_left_fender' || p.id === 'rear_left_door') {
          updated[p.id] = 'Poteen';
        } else if (p.id.includes('fender')) {
          updated[p.id] = 'Touch-up';
        } else {
          updated[p.id] = 'Genuine';
        }
      }
    });
    setField('panelConditions', updated);
  };

  return (
    <div
      ref={containerRef}
      onClick={closePopover}
      className="relative w-full max-w-4xl mx-auto select-none flex flex-col items-center"
    >
      {/* Header & Preset Switchers */}
      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0071e3] animate-pulse" />
          <span className="text-sm font-bold text-[#1d1d1f]">
            15-Point Body Evaluation Panel (Paint & Putty Matrix)
          </span>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset('genuine')}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-black/[0.04] hover:bg-black/[0.08] text-[#1d1d1f] border border-black/10 transition"
          >
            🌟 100% Genuine
          </button>
          <button
            type="button"
            onClick={() => applyPreset('touchup')}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-black/[0.04] hover:bg-black/[0.08] text-[#1d1d1f] border border-black/10 transition"
          >
            🚗 2-3 Touchups
          </button>
          <button
            type="button"
            onClick={() => applyPreset('showered')}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-black/[0.04] hover:bg-black/[0.08] text-[#1d1d1f] border border-black/10 transition"
          >
            ✨ Showered Sides
          </button>
          <button
            type="button"
            onClick={() => applyPreset('putty')}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-black/[0.04] hover:bg-black/[0.08] text-[#1d1d1f] border border-black/10 transition"
          >
            ⚠️ With Putty
          </button>
        </div>
      </div>

      {/* Color Legend */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6 text-xs">
        {(['Genuine', 'Touch-up', 'Poteen', 'Replaced'] as ConditionType[]).map((cond) => {
          const cfg = CONDITION_CONFIG[cond];
          const count = counts[cond] || 0;
          return (
            <div
              key={cond}
              className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                count > 0 ? cfg.badgeBg : 'bg-[#fbfbfd] border-black/[0.08] opacity-70'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                <span className="font-semibold text-[#1d1d1f] text-[11px]">{cfg.label}</span>
              </div>
              <span className={`font-mono font-bold text-xs ${count > 0 ? cfg.badgeText : 'text-[#86868b]'}`}>
                {count}/15
              </span>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Interactive Diagram + 15 Panel Dropdown List */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Scaled Top-Down SVG Diagram (5 cols) */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="relative w-full max-w-[340px] aspect-[1/2] rounded-[32px] overflow-hidden bg-gradient-to-b from-[#fbfbfd] via-[#f5f5f7] to-[#ebebee] border border-black/10 shadow-[0_12px_40px_rgba(0,0,0,0.06)]">
            {/* Background Texture */}
            <Image
              src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=85&w=1000&auto=format&fit=crop"
              alt="Precision Engineered Vehicle Chassis"
              fill
              priority
              sizes="340px"
              className="object-cover object-center opacity-25 mix-blend-multiply filter contrast-125 pointer-events-none"
            />

            {/* Grid Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000006_1px,transparent_1px),linear-gradient(to_bottom,#00000006_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

            {/* SVG Interactive Layers */}
            <svg viewBox="0 0 1000 2000" className="absolute inset-0 w-full h-full z-10">
              {AUDIT_PANELS.map((panel) => {
                const currentCondition = panelConditions[panel.id] || 'Genuine';
                const style = CONDITION_CONFIG[currentCondition];
                const isHovered = hoveredPanelId === panel.id;
                const isActive = activePopover?.panelId === panel.id;

                return (
                  <motion.path
                    key={panel.id}
                    d={panel.d}
                    animate={{
                      fill: style.fill,
                      stroke: isActive || isHovered ? '#0071e3' : style.stroke,
                      strokeWidth: isActive ? 6 : isHovered ? 4.5 : 2.5,
                    }}
                    transition={{ duration: 0.2 }}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredPanelId(panel.id)}
                    onMouseLeave={() => setHoveredPanelId(null)}
                    onClick={(e) => handlePanelClick(panel, e)}
                  />
                );
              })}
            </svg>

            <div className="absolute inset-x-0 bottom-3 flex justify-center pointer-events-none">
              <span className="text-[10px] font-mono tracking-wider text-[#86868b] uppercase bg-white/70 px-2 py-0.5 rounded-full border border-black/10">
                Click panel to toggle condition
              </span>
            </div>
          </div>
        </div>

        {/* Right: Explicit 15-Point Body Evaluation Panel Dropdown Controls (7 cols) */}
        <div className="lg:col-span-7 w-full space-y-2.5">
          <div className="flex items-center justify-between pb-2 border-b border-black/[0.08]">
            <span className="text-xs font-bold text-[#1d1d1f] uppercase tracking-wider">
              Accessible Condition Dropdowns
            </span>
            <span className="text-[11px] text-[#86868b]">Select paint / putty for each point</span>
          </div>

          <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1 scrollbar-thin">
            {AUDIT_PANELS.map((panel) => {
              const currentCondition = panelConditions[panel.id] || 'Genuine';
              const cfg = CONDITION_CONFIG[currentCondition];

              return (
                <div
                  key={panel.id}
                  className={`p-3 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    hoveredPanelId === panel.id ? 'border-[#0071e3] bg-blue-50/20 shadow-sm' : 'border-black/[0.08] bg-[#fbfbfd]'
                  }`}
                  onMouseEnter={() => setHoveredPanelId(panel.id)}
                  onMouseLeave={() => setHoveredPanelId(null)}
                >
                  <div className="flex items-center gap-2.5 min-w-[180px]">
                    <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
                    <div>
                      <div className="text-xs font-bold text-[#1d1d1f]">{panel.name}</div>
                      <div className="text-[10px] text-[#86868b] flex items-center gap-1.5">
                        <span>{panel.category}</span>
                        <span>•</span>
                        <span>{panel.thickness}</span>
                      </div>
                    </div>
                  </div>

                  {/* Dropdown Selector for Paint / Putty */}
                  <div className="flex items-center gap-2">
                    <select
                      value={currentCondition}
                      onChange={(e) => setPanelCondition(panel.id, e.target.value as ConditionType)}
                      className="px-3 py-1.5 rounded-xl border border-black/[0.15] bg-white text-xs font-semibold text-[#1d1d1f] focus:ring-2 focus:ring-black outline-none transition cursor-pointer shadow-sm"
                    >
                      <option value="Genuine">Original Paint (&lt;120µm)</option>
                      <option value="Touch-up">Shower / Repainted (130-180µm)</option>
                      <option value="Poteen">Putty Applied (&gt;250µm)</option>
                      <option value="Replaced">Replaced Panel (OEM/Kabli)</option>
                    </select>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase font-mono ${cfg.badgeBg} ${cfg.badgeText}`}
                    >
                      {currentCondition === 'Touch-up' ? 'Touchup' : currentCondition}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const InteractiveCarChassis = CarBodyScanner;
export default CarBodyScanner;
