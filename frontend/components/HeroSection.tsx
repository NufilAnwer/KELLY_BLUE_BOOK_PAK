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
    <section className="relative w-full h-screen min-h-[700px] flex items-center justify-center overflow-hidden bg-black select-none">
      
      {/* 1. Cinematic Background with Dynamic Crossfade */}
      <motion.div
        key={carImageUrl || 'default'}
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 0.38, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.32, 0.72, 0, 1] }}
        className="absolute inset-0 z-0 pointer-events-none"
      >
        <Image
          src={carImageUrl || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=85&w=2560&auto=format&fit=crop'}
          alt="Cinematic Automotive Background"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center filter contrast-125 brightness-90"
        />
        
        {/* Apple Vignette & Heavy Bottom Gradient to Pure Black */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_20%,_#000000_80%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black" />
      </motion.div>

      {/* 2. Text Reveal with Mask Image Effect */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center flex flex-col items-center">
        
        {/* Subtle pill tag */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.32, 0.72, 0, 1] }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 text-neutral-300 text-xs font-semibold tracking-wider uppercase mb-8 shadow-2xl"
        >
          <Sparkles size={13} className="text-blue-400" />
          <span>PakValuate Pro • Machine-Learning Precision</span>
        </motion.div>

        {/* Mask-Image Headline Reveal */}
        <div className="overflow-hidden py-2">
          <motion.h1
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-appleHeader leading-[1.08] max-w-4xl"
          >
            Know the true value. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-200 to-neutral-400">
              Down to the exact panel.
            </span>
          </motion.h1>
        </div>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.65, ease: [0.32, 0.72, 0, 1] }}
          className="mt-6 text-base sm:text-xl text-neutral-400 max-w-2xl font-normal tracking-appleBody leading-relaxed"
        >
          Trained on 10,000+ actual PakWheels & OLX Pakistan listings. Calibrated with a 15-panel body condition inspection to account for every touch-up and poteen repair.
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
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-white hover:bg-neutral-200 text-black font-semibold text-sm tracking-tight transition-all duration-200 shadow-[0_0_30px_rgba(255,255,255,0.3)] flex items-center justify-center gap-2"
          >
            <span>Begin Valuation</span>
            <ArrowDown size={15} />
          </button>

          <a
            href="#audit-chassis"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-white/10 hover:bg-white/15 text-white font-medium text-sm tracking-tight backdrop-blur-xl border border-white/15 transition-all duration-200"
          >
            Explore 15-Panel Audit
          </a>
        </motion.div>
      </div>

      {/* Floating Scroll Indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-neutral-500 pointer-events-none"
      >
        <span className="text-[10px] tracking-widest uppercase font-semibold">Scroll</span>
        <div className="w-1 h-3 rounded-full bg-neutral-600" />
      </motion.div>
    </section>
  );
};

