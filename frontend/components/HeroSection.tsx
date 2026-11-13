'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowDown, Sparkles } from 'lucide-react';
import { useValuationStore } from '../lib/store';

export const HeroSection: React.FC = () => {
  const { carImageUrl } = useValuationStore();

  const handleScrollToWizard = () => {
    document.getElementById('wizard-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative w-full h-screen min-h-[700px] flex items-center justify-center overflow-hidden bg-[#fbfbfd] select-none pt-14">
      {/* 1. Cinematic Background with Dynamic Crossfade */}
      <motion.div
        key={carImageUrl || 'default'}
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 0.18, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.32, 0.72, 0, 1] }}
        className="absolute inset-0 z-0 pointer-events-none"
      >
        <Image
          src={carImageUrl || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=85&w=2560&auto=format&fit=crop'}
          alt="Cinematic Automotive Background"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center filter contrast-110 brightness-105"
        />

        {/* Apple Soft White Vignette & Bottom Fade */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_30%,_#fbfbfd_85%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#fbfbfd]/70 via-transparent to-[#fbfbfd]" />
      </motion.div>

      {/* 2. Text Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center flex flex-col items-center">
        {/* Subtle Apple Pill Tag */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.32, 0.72, 0, 1] }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/[0.04] backdrop-blur-xl border border-black/[0.08] text-[#515154] text-xs font-semibold tracking-wider uppercase mb-6 shadow-sm"
        >
          <Sparkles size={13} className="text-[#0071e3]" />
          <span>PakValuate Pro • Machine-Learning Precision</span>
        </motion.div>

        {/* Headline */}
        <div className="overflow-hidden py-1">
          <motion.h1
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-[#1d1d1f] tracking-appleHeader leading-[1.08] max-w-4xl"
          >
            Know the true value. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1d1d1f] via-[#434346] to-[#86868b]">
              Down to the exact panel.
            </span>
          </motion.h1>
        </div>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.65, ease: [0.32, 0.72, 0, 1] }}
          className="mt-6 text-base sm:text-xl text-[#6e6e73] max-w-2xl font-normal tracking-appleBody leading-relaxed"
        >
          Trained on 11,000+ actual PakWheels & OLX Pakistan listings. Calibrated with a certified 15-panel body condition audit to account for every touch-up, poteen, and replaced piece.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.85, ease: [0.32, 0.72, 0, 1] }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
        >
          <button
            type="button"
            onClick={handleScrollToWizard}
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold text-sm tracking-tight transition-all duration-200 shadow-[0_10px_25px_rgba(0,0,0,0.15)] flex items-center justify-center gap-2"
          >
            <span>Begin Valuation</span>
            <ArrowDown size={15} />
          </button>

          <a
            href="#audit-chassis"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-black/[0.05] hover:bg-black/[0.08] text-[#1d1d1f] font-medium text-sm tracking-tight backdrop-blur-xl border border-black/10 transition-all duration-200"
          >
            Explore 15-Panel Audit
          </a>
        </motion.div>
      </div>

      {/* Floating Scroll Indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-[#86868b] pointer-events-none"
      >
        <span className="text-[10px] tracking-widest uppercase font-semibold">Scroll</span>
        <div className="w-1 h-3 rounded-full bg-[#86868b]" />
      </motion.div>
    </section>
  );
};

export default HeroSection;
