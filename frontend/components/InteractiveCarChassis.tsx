'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useValuationStore, ConditionType } from '../lib/store';
import { ShieldCheck, Paintbrush, AlertTriangle, RefreshCw, X } from 'lucide-react';

interface PanelDefinition {
  id: string;
  name: string;
  d: string;
  anchorX: number; // Percentage X for popover anchoring
  anchorY: number; // Percentage Y for popover anchoring
  category: 'Front' | 'Cabin' | 'Rear' | 'Structure';
}

// 15 Complete, production-accurate top-down automotive body panels on a 1000 x 2000 canvas
const PANELS: PanelDefinition[] = [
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
    name: 'Left Pillar (A/B/C)',
    category: 'Structure',
    d: 'M 285,630 L 340,640 L 325,1380 L 280,1370 Z',
    anchorX: 30,
    anchorY: 50,
  },
  {
    id: 'right_pillar',
    name: 'Right Pillar (A/B/C)',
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

const CONDITION_COLORS: Record<ConditionType, { fill: string; stroke: string; label: string; dot: string }> = {
  Genuine: {
    fill: 'transparent',
    stroke: 'rgba(255, 255, 255, 0.22)',
    label: 'Genuine Paint',
    dot: 'bg-emerald-400',
  },
  'Touch-up': {
    fill: 'rgba(255, 255, 0, 0.22)',
    stroke: '#ffd60a',
    label: 'Touch-up Spray',
    dot: 'bg-amber-400',
  },
  Poteen: {
    fill: 'rgba(255, 165, 0, 0.32)',
    stroke: '#ff9f0a',
    label: 'Poteen / Putty',
    dot: 'bg-orange-500',
  },
  Replaced: {
    fill: 'rgba(255, 0, 0, 0.35)',
    stroke: '#ff453a',
    label: 'Replaced Panel',
    dot: 'bg-rose-500',
  },
};

export const InteractiveCarChassis: React.FC = () => {
  const { panelConditions, setPanelCondition } = useValuationStore();
  const [hoveredPanelId, setHoveredPanelId] = useState<string | null>(null);
  const [activePopover, setActivePopover] = useState<{
    panelId: string;
    x: number;
    y: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const handlePanelClick = (panel: PanelDefinition, e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePopover({
      panelId: panel.id,
      x: panel.anchorX,
      y: panel.anchorY,
    });
  };

  const closePopover = () => setActivePopover(null);

  const activePanelDef = PANELS.find((p) => p.id === activePopover?.panelId);

  return (
    <div
      ref={containerRef}
      onClick={closePopover}
      className="relative w-full max-w-[420px] mx-auto select-none flex flex-col items-center"
    >
      {/* 1. Photorealistic Base Image & Ambient Glow Container */}
      <div className="relative w-full aspect-[1/2] rounded-[36px] overflow-hidden bg-gradient-to-b from-neutral-900 via-neutral-950 to-black border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.8),inset_0_0_0_1px_rgba(255,255,255,0.08)]">
        
        {/* Soft Radial Automotive Lighting */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/15 via-transparent to-transparent pointer-events-none" />

        {/* Photorealistic Top-Down Automotive Base Texture */}
        <Image
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=85&w=1000&auto=format&fit=crop"
          alt="Precision Engineered Vehicle Chassis"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 420px"
          className="object-cover object-center opacity-30 mix-blend-luminosity filter contrast-125 pointer-events-none"
        />

        {/* Precision Laser Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

        {/* 2. Scaled SVG Interactive Layer (1000 x 2000) */}
        <svg
          viewBox="0 0 1000 2000"
          className="absolute inset-0 w-full h-full z-10"
          style={{ mixBlendMode: 'normal' }}
        >
          <defs>
            <filter id="apple-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {PANELS.map((panel) => {
            const currentCondition = panelConditions[panel.id] || 'Genuine';
            const style = CONDITION_COLORS[currentCondition];
            const isHovered = hoveredPanelId === panel.id;
            const isActive = activePopover?.panelId === panel.id;

            return (
              <path
                key={panel.id}
                d={panel.d}
                fill={style.fill}
                stroke={isActive ? '#ffffff' : isHovered ? '#ffffff' : style.stroke}
                strokeWidth={isActive ? '5' : isHovered ? '4' : '2'}
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{
                  mixBlendMode: currentCondition === 'Genuine' ? 'normal' : 'overlay',
                  filter: isHovered || isActive ? 'url(#apple-glow)' : 'none',
                  transition: 'stroke 0.25s cubic-bezier(0.32, 0.72, 0, 1), fill 0.3s ease, stroke-width 0.25s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={() => setHoveredPanelId(panel.id)}
                onMouseLeave={() => setHoveredPanelId(null)}
                onClick={(e) => handlePanelClick(panel, e)}
              />
            );
          })}
        </svg>

        {/* 3. Floating Popover (Radix-Style Apple Popover) */}
        <AnimatePresence>
          {activePopover && activePanelDef && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 6 }}
              transition={{ type: 'spring', stiffness: 500, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                left: `${Math.min(78, Math.max(22, activePopover.x))}%`,
                top: `${Math.min(84, Math.max(16, activePopover.y))}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="z-50 w-72 p-4 rounded-2xl bg-neutral-900/90 backdrop-blur-2xl border border-white/20 shadow-[0_20px_40px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.2)] text-white"
            >
              <div className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase">
                    Audit Region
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
                  const itemStyle = CONDITION_COLORS[cond];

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
                        <span className={`w-2 h-2 rounded-full ${itemStyle.dot}`} />
                        <span>{itemStyle.label}</span>
                      </div>
                      {isSelected && (
                        <span className="text-[10px] font-mono text-blue-400 font-bold">ACTIVE</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Audit Legend Bar */}
      <div className="mt-4 flex flex-wrap justify-center gap-3 text-[11px] font-medium text-neutral-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full border border-white/40" /> Genuine (0%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400" /> Touch-up (-3%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-orange-500" /> Poteen (-8%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500" /> Replaced (-15%)
        </span>
      </div>
    </div>
  );
};

