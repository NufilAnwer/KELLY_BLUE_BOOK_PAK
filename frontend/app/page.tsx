'use client';

import React from 'react';
import { HeroSection } from '../components/HeroSection';
import { ValuationWizard } from '../components/ValuationWizard';
import { VehicleComparison } from '../components/VehicleComparison';
import { LiveMarketplace } from '../components/LiveMarketplace';

export default function Page() {
  return (
    <div className="min-h-screen bg-black text-[#f5f5f7] flex flex-col font-sans">
      {/* Global Apple Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-black/60 backdrop-blur-2xl border-b border-white/10 flex items-center justify-between px-6 sm:px-12">
        <div className="flex items-center gap-2.5">
          <span className="w-5 h-5 rounded-md bg-gradient-to-tr from-[#0071e3] to-blue-400 flex items-center justify-center font-bold text-white text-[10px]">
            
          </span>
          <span className="font-semibold text-sm text-white tracking-tight">
            PakValuate <span className="text-neutral-400 font-normal">Pro</span>
          </span>
        </div>

        <nav className="flex items-center gap-5 sm:gap-6 text-xs text-neutral-400 font-medium">
          <a href="#wizard-section" className="hover:text-white transition-colors">
            Valuation Engine
          </a>
          <a href="#audit-chassis" className="hover:text-white transition-colors">
            15-Panel Audit
          </a>
          <a href="#compare-section" className="hover:text-white transition-colors">
            Compare Models
          </a>
          <a href="#live-marketplace" className="hover:text-white transition-colors">
            Classifieds
          </a>
          <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/10 text-neutral-300 border border-white/10">
            v3.0 Live
          </span>
        </nav>
      </header>

      {/* Main Experience */}
      <main className="flex-1">
        <HeroSection />
        <ValuationWizard />
        <VehicleComparison />
        <LiveMarketplace />
      </main>

      {/* Apple Minimalist Footer */}
      <footer className="border-t border-white/10 py-12 px-6 sm:px-12 bg-black text-xs text-neutral-500">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>
            Copyright © 2026 PakValuate Pro Inc. All rights reserved. Calibrated on 11,000+ PakWheels & OLX Pakistan listings.
          </p>
          <div className="flex gap-6">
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
