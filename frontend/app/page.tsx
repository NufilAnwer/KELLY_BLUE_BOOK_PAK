'use client';

import React, { useState } from 'react';
import { HeroSection } from '../components/HeroSection';
import { TenStepWizard } from '../components/TenStepWizard';
import { ValuationWizard } from '../components/ValuationWizard';
import { VehicleComparison } from '../components/VehicleComparison';
import { MarketIntelligence } from '../components/MarketIntelligence';
import { ResearchIntelligence } from '../components/ResearchIntelligence';
import { LiveMarketplace } from '../components/LiveMarketplace';

export default function Page() {
  const [valuationMode, setValuationMode] = useState<'ten_step' | 'quick_studio'>('ten_step');

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f] flex flex-col font-sans">
      {/* Global Apple Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-white/80 backdrop-blur-2xl border-b border-black/[0.08] flex items-center justify-between px-6 sm:px-12 transition-all">
        <div className="flex items-center gap-2.5">
          <span className="w-5 h-5 rounded-md bg-[#1d1d1f] flex items-center justify-center font-bold text-white text-[10px] shadow-sm">
            
          </span>
          <span className="font-semibold text-sm text-[#1d1d1f] tracking-tight">
            PakValuate <span className="text-[#86868b] font-normal">Pro</span>
          </span>
        </div>

        <nav className="flex items-center gap-4 sm:gap-7 text-xs text-[#515154] font-medium">
          <a href="#wizard-section" className="hover:text-[#1d1d1f] transition-colors">
            10-Step Wizard
          </a>
          <a href="#studio-section" className="hover:text-[#1d1d1f] transition-colors">
            Quick Studio
          </a>
          <a href="#market-intelligence" className="hover:text-[#1d1d1f] transition-colors">
            Market Intel
          </a>
          <a href="#compare-section" className="hover:text-[#1d1d1f] transition-colors">
            Compare Models
          </a>
          <a href="#research-intelligence" className="hover:text-[#1d1d1f] transition-colors">
            ML Research
          </a>
          <a href="#live-marketplace" className="hover:text-[#1d1d1f] transition-colors">
            Classifieds
          </a>
          <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-black/[0.05] text-[#1d1d1f] border border-black/10">
            v3.0 Certified
          </span>
        </nav>
      </header>

      {/* Main Experience */}
      <main className="flex-1">
        <HeroSection />

        {/* Apple Mode Switcher Bar */}
        <div className="max-w-md mx-auto pt-8 px-4 flex justify-center">
          <div className="p-1 rounded-full bg-[#f2f2f7] border border-black/[0.06] flex items-center gap-1 shadow-inner">
            <button
              type="button"
              onClick={() => setValuationMode('ten_step')}
              className={`px-5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                valuationMode === 'ten_step'
                  ? 'bg-white text-[#1d1d1f] shadow-sm'
                  : 'text-[#86868b] hover:text-[#1d1d1f]'
              }`}
            >
              📋 10-Step Certified Wizard
            </button>
            <button
              type="button"
              onClick={() => setValuationMode('quick_studio')}
              className={`px-5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                valuationMode === 'quick_studio'
                  ? 'bg-white text-[#1d1d1f] shadow-sm'
                  : 'text-[#86868b] hover:text-[#1d1d1f]'
              }`}
            >
              ⚡ Quick Studio (3-Step)
            </button>
          </div>
        </div>

        {/* Selected Engine View */}
        {valuationMode === 'ten_step' ? (
          <TenStepWizard />
        ) : (
          <ValuationWizard />
        )}

        {/* Market Intelligence Section (URL & Market Comps) */}
        <MarketIntelligence />

        {/* Model Comparison */}
        <VehicleComparison />

        {/* Applied ML & Data Science Research Intelligence */}
        <ResearchIntelligence />

        {/* Live Marketplace */}
        <LiveMarketplace />
      </main>

      {/* Apple Minimalist Footer */}
      <footer className="border-t border-black/[0.08] py-12 px-6 sm:px-12 bg-[#f5f5f7] text-xs text-[#86868b]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>
            Copyright © 2026 PakValuate Pro Inc. All rights reserved. Calibrated on 11,000+ PakWheels & OLX Pakistan listings.
          </p>
          <div className="flex gap-6 text-[#515154]">
            <span>SF Pro Display</span>
            <span>XGBoost ML</span>
            <span>TreeSHAP Powered</span>
            <span>Verified Search Links</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
