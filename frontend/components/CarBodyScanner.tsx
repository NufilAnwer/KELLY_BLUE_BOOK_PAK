'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useValuationStore, ConditionType } from '../lib/store';
import { ShieldCheck, Paintbrush, AlertTriangle, RefreshCw, X, Check } from 'lucide-react';

export interface PanelDefinition {
  id: string;
  name: string;
  d: string;
  anchorX: number; // Percentage X for tooltip/popover
  anchorY: number; // Percentage Y for tooltip/popover
  category: 'Front' | 'Cabin' | 'Rear' | 'Structure';
}

// 15 Complete, top-down automotive body panels on a 1000 x 2000 canvas
export const AUDIT_PANELS: PanelDefinition[] = [
  {
    id: 'front_bumper',
    name: 'Front Bumper',
    category: 'Front',
    d: 'M 240,180 C 330,110 670,110 760,180 C 785,200 790,230 765,245 C 670,220 330,220 235,245 C 210,230 215,200 240,180 Z',
    anchorX: 50,
    anchorY: 10,
  },
  {
    id: 'hood',
    name: 'Hood / Bonnet',
    category: 'Front',
    d: 'M 260,255 C 340,240 660,240 740,255 L 720,620 C 650,640 350,640 280,620 Z',
    anchorX: 50,
    anchorY: 22,
  },
  {
    id: 'front_left_fender',
    name: 'Front Left Fender',
    category: 'Front',
    d: 'M 230,250 L 260,255 L 280,620 L 205,620 C 190,520 185,380 230,250 Z',
    anchorX: 23,
    anchorY: 22,
  },
  {
    id: 'front_right_fender',
    name: 'Front Right Fender',
    category: 'Front',
    d: 'M 770,250 L 740,255 L 720,620 L 795,620 C 810,520 815,380 770,250 Z',
    anchorX: 77,
    anchorY: 22,
  },
  {
    id: 'left_pillar',
    name: 'Left Pillars (A/B/C)',
    category: 'Structure',
    d: 'M 285,630 L 340,640 L 325,1380 L 280,1370 Z',
    anchorX: 30,
    anchorY: 50,
  },
  {
    id: 'right_pillar',
    name: 'Right Pillars (A/B/C)',
    category: 'Structure',
    d: 'M 715,630 L 660,640 L 675,1380 L 720,1370 Z',
    anchorX: 70,
    anchorY: 50,
  },
  {
    id: 'front_left_door',
    name: 'Front Left Door',
    category: 'Cabin',
    d: 'M 205,630 L 275,635 L 275,1000 L 195,995 C 192,870 195,740 205,630 Z',
    anchorX: 22,
    anchorY: 41,
  },
  {
    id: 'front_right_door',
    name: 'Front Right Door',
    category: 'Cabin',
    d: 'M 795,630 L 725,635 L 725,1000 L 805,995 C 808,870 805,740 795,630 Z',
    anchorX: 78,
    anchorY: 41,
  },
  {
    id: 'rear_left_door',
    name: 'Rear Left Door',
    category: 'Cabin',
    d: 'M 195,1010 L 275,1010 L 275,1370 L 205,1370 C 198,1250 196,1130 195,1010 Z',
    anchorX: 22,
    anchorY: 59,
  },
  {
    id: 'rear_right_door',
    name: 'Rear Right Door',
    category: 'Cabin',
    d: 'M 805,1010 L 725,1010 L 725,1370 L 795,1370 C 802,1250 804,1130 805,1010 Z',
    anchorX: 78,
    anchorY: 59,
  },
  {
    id: 'roof',
    name: 'Roof Panel',
    category: 'Cabin',
    d: 'M 350,650 C 450,640 550,640 650,650 L 665,1370 C 550,1380 450,1380 335,1370 Z',
    anchorX: 50,
    anchorY: 50,
  },
  {
    id: 'rear_left_fender',
    name: 'Rear Left Quarter',
    category: 'Rear',
    d: 'M 205,1380 L 275,1380 L 290,1750 L 235,1740 C 205,1640 198,1500 205,1380 Z',
    anchorX: 24,
    anchorY: 78,
  },
  {
    id: 'rear_right_fender',
    name: 'Rear Right Quarter',
    category: 'Rear',
    d: 'M 795,1380 L 725,1380 L 710,1750 L 765,1740 C 795,1640 802,1500 795,1380 Z',
    anchorX: 76,
    anchorY: 78,
  },
  {
    id: 'trunk',
    name: 'Trunk / Boot',
    category: 'Rear',
    d: 'M 300,1385 C 420,1395 580,1395 700,1385 L 685,1760 C 580,1775 420,1775 315,1760 Z',
    anchorX: 50,
    anchorY: 79,
  },
  {
    id: 'rear_bumper',
    name: 'Rear Bumper',
    category: 'Rear',
    d: 'M 240,1770 C 340,1785 660,1785 760,1770 C 780,1800 780,1835 750,1865 C 650,1890 350,1890 250,1865 C 220,1835 220,1800 240,1770 Z',
    anchorX: 50,
    anchorY: 92,
  },
];

// Apple color palette for panel condition states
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
    fill: 'rgba(48, 209, 88, 0.12)',
    stroke: 'rgba(48, 209, 88, 0.55)',
    glow: 'rgba(48, 209, 88, 0.4)',
    label: 'Genuine Paint',
    sublabel: 'Factory showroom coat (<120µm)',
    depreciation: '0% impact',
    dot: 'bg-emerald-400',
    badgeBg: 'bg-emerald-500/10 border-emerald-500/30',
    badgeText: 'text-emerald-400',
  },
  'Touch-up': {
    fill: 'rgba(255, 214, 10, 0.28)',
    stroke: '#ffd60a',
    glow: 'rgba(255, 214, 10, 0.5)',
    label: 'Painted / Touch-up',
    sublabel: 'Resprayed surface without filler',
    depreciation: '-2% to -4%',
    dot: 'bg-amber-400',
    badgeBg: 'bg-amber-500/10 border-amber-500/30',
    badgeText: 'text-amber-400',
  },
  Poteen: {
    fill: 'rgba(255, 159, 10, 0.42)',
    stroke: '#ff9f0a',
    glow: 'rgba(255, 159, 10, 0.6)',
    label: 'Putty / Poteen',
    sublabel: 'Body filler detected (>250µm)',
    depreciation: '-6% to -10%',
    dot: 'bg-orange-500',
    badgeBg: 'bg-orange-500/10 border-orange-500/30',
    badgeText: 'text-orange-400',
  },
  Replaced: {
    fill: 'rgba(255, 69, 58, 0.5)',
    stroke: '#ff453a',
    glow: 'rgba(255, 69, 58, 0.7)',
    label: 'Replaced Panel',
    sublabel: 'Kabli or aftermarket piece',
    depreciation: '-12% to -18%',
    dot: 'bg-rose-500',
    badgeBg: 'bg-rose-500/10 border-rose-500/30',
    badgeText: 'text-rose-400',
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

  // Cycle to next condition on click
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

  // Compute condition tallies
  const counts = Object.values(panelConditions).reduce(
    (acc, val) => {
      acc[val] = (acc[val] || 0) + 1;
      return acc;
    },
    { Genuine: 0, 'Touch-up': 0, Poteen: 0, Replaced: 0 } as Record<ConditionType, number>,
  );

  const setAllGenuine = () => {
    const updated: Record<string, ConditionType> = {};
    AUDIT_PANELS.forEach((p) => {
      updated[p.id] = 'Genuine';
    });
    setField('panelConditions', updated);
  };

  return (
    <div
      ref={containerRef}
      onClick={closePopover}
      className="relative w-full max-w-[440px] mx-auto select-none flex flex-col items-center"
    >
      {/* Top Controls Bar */}
      <div className="w-full flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-1.5 text-xs text-neutral-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span>Interactive 15-Panel Matrix</span>
        </div>
        <button
          type="button"
          onClick={setAllGenuine}
          className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10"
        >
          <RefreshCw size={11} />
          Reset All Genuine
        </button>
      </div>

      {/* 1. Photorealistic Base Image & Ambient Glow Container */}
      <div className="relative w-full aspect-[1/2] rounded-[36px] overflow-hidden bg-gradient-to-b from-neutral-900 via-neutral-950 to-black border border-white/15 shadow-[0_25px_60px_rgba(0,0,0,0.85),inset_0_0_0_1px_rgba(255,255,255,0.1)]">
        {/* Soft Radial Automotive Lighting */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(0,113,227,0.18)_0%,_transparent_60%)] pointer-events-none" />

        {/* Photorealistic Top-Down Automotive Base Texture */}
        <Image
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=85&w=1000&auto=format&fit=crop"
          alt="Precision Engineered Vehicle Chassis"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 440px"
          className="object-cover object-center opacity-30 mix-blend-luminosity filter contrast-125 pointer-events-none"
        />

        {/* Laser Grid Background Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

        {/* 2. Scaled SVG Interactive Layer (1000 x 2000) */}
        <svg
          viewBox="0 0 1000 2000"
          className="absolute inset-0 w-full h-full z-10"
          style={{ mixBlendMode: 'normal' }}
        >
          <defs>
            <filter id="apple-glow-strong" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="10" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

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
                  stroke: isActive || isHovered ? '#ffffff' : style.stroke,
                  strokeWidth: isActive ? 5 : isHovered ? 4 : 2.5,
                }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{
                  mixBlendMode: currentCondition === 'Genuine' ? 'normal' : 'overlay',
                  filter: isHovered || isActive ? 'url(#apple-glow-strong)' : 'none',
                  cursor: 'pointer',
                }}
                onMouseEnter={() => setHoveredPanelId(panel.id)}
                onMouseLeave={() => setHoveredPanelId(null)}
                onClick={(e) => handlePanelClick(panel, e)}
              />
            );
          })}
        </svg>

        {/* Center Car Dimensions / Tech Watermark */}
        <div className="absolute inset-x-0 bottom-4 flex justify-center pointer-events-none">
          <span className="text-[10px] font-mono tracking-widest text-white/30 uppercase">
            Click panel to cycle condition
          </span>
        </div>

        {/* 3. Floating Popover Modal */}
        <AnimatePresence>
          {activePopover && activePanelDef && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 8 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                left: `${Math.min(78, Math.max(22, activePopover.x))}%`,
                top: `${Math.min(84, Math.max(16, activePopover.y))}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="z-50 w-72 p-4 rounded-2xl bg-neutral-950/95 backdrop-blur-2xl border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.2)] text-white"
            >
              <div className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-[10px] font-bold tracking-widest text-blue-400 uppercase">
                    Auditing Region
                  </span>
                  <h4 className="text-sm font-bold tracking-tight text-white">
                    {activePanelDef.name}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={closePopover}
                  className="p-1 rounded-full hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
                >
                  <X size={14} />
                </button>
              </div>

              {/* 4 Condition Selection Pills */}
              <div className="flex flex-col gap-1.5">
                {(['Genuine', 'Touch-up', 'Poteen', 'Replaced'] as ConditionType[]).map((cond) => {
                  const isSelected = (panelConditions[activePanelDef.id] || 'Genuine') === cond;
                  const itemConfig = CONDITION_CONFIG[cond];

                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => {
                        setPanelCondition(activePanelDef.id, cond);
                        closePopover();
                      }}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-white/15 border border-white/30 text-white shadow-inner'
                          : 'bg-white/5 border border-white/5 text-neutral-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${itemConfig.dot}`} />
                        <div>
                          <div className="font-semibold text-white">{itemConfig.label}</div>
                          <div className="text-[10px] text-neutral-400">{itemConfig.depreciation}</div>
                        </div>
                      </div>
                      {isSelected && <Check size={14} className="text-blue-400" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Audit Summary Badges */}
      <div className="grid grid-cols-4 gap-2 w-full mt-4">
        {(['Genuine', 'Touch-up', 'Poteen', 'Replaced'] as ConditionType[]).map((cond) => {
          const cfg = CONDITION_CONFIG[cond];
          const count = counts[cond] || 0;
          return (
            <div
              key={cond}
              className={`p-2 rounded-xl border text-center transition-all ${
                count > 0 ? cfg.badgeBg : 'bg-white/[0.02] border-white/5 opacity-50'
              }`}
            >
              <div className="text-[10px] font-semibold text-neutral-400">{cond}</div>
              <div className={`text-base font-bold font-mono ${count > 0 ? cfg.badgeText : 'text-neutral-500'}`}>
                {count} / 15
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Re-export as InteractiveCarChassis for backwards-compatibility
export const InteractiveCarChassis = CarBodyScanner;
export default CarBodyScanner;

