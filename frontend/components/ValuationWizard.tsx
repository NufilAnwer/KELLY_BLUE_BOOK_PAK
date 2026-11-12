'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useValuationStore } from '../lib/store';
import { InteractiveCarChassis } from './InteractiveCarChassis';
import { ValuationResult } from './ValuationResult';
import { ChevronRight, ChevronLeft, Sparkles, AlertCircle } from 'lucide-react';

const POPULAR_MAKES = ['Toyota', 'Honda', 'Suzuki', 'Hyundai', 'KIA', 'Nissan', 'MG', 'Changan'];
const POPULAR_MODELS: Record<string, string[]> = {
  Toyota: ['Corolla', 'Yaris', 'Fortuner', 'Hilux', 'Prius', 'Prado', 'Land Cruiser'],
  Honda: ['Civic', 'City', 'BR-V', 'Vezel', 'Accord'],
  Suzuki: ['Alto', 'Cultus', 'Wagon R', 'Swift', 'Mehran', 'Bolan'],
  Hyundai: ['Tucson', 'Elantra', 'Sonata', 'Santa Fe'],
  KIA: ['Sportage', 'Picanto', 'Stonic', 'Sorento'],
  Nissan: ['Dayz', 'Note', 'Juke', 'Sunny'],
  MG: ['HS', 'ZS EV'],
  Changan: ['Alsvin', 'Oshan X7', 'Karvaan'],
};

const PAKISTANI_CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Gujranwala'];

export const ValuationWizard: React.FC = () => {
  const {
    currentStep,
    nextStep,
    prevStep,
    make,
    model,
    year,
    mileage,
    transmission,
    city,
    carImageUrl,
    isLoading,
    error,
    setField,
    fetchDynamicImage,
    submitValuation,
  } = useValuationStore();

  // Crossfade trigger whenever Make or Model updates
  useEffect(() => {
    fetchDynamicImage(make, model);
  }, [make, model, fetchDynamicImage]);

  const modelsList = POPULAR_MODELS[make] || ['Corolla', 'Civic', 'City', 'Alto', 'Sportage'];

  return (
    <section id="wizard-section" className="relative min-h-screen py-24 px-6 overflow-hidden bg-black">
      
      {/* Magic Background: Smooth Crossfading Car Asset with Heavy Dark Radial Overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={carImageUrl || 'base-bg'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.22 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={carImageUrl || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=85&w=2560&auto=format&fit=crop'}
              alt="Dynamic Car Canvas"
              fill
              sizes="100vw"
              className="object-cover object-center filter blur-xl scale-110 brightness-75 contrast-125"
            />
          </motion.div>
        </AnimatePresence>

        {/* Heavy Apple Radial Dark Gradient to preserve contrast */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#000000_30%,_#09090b_90%)] opacity-90" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        
        {/* Step Indicator Header */}
        <div className="flex items-center justify-center gap-3 mb-12">
          {[
            { step: 1, title: 'Specifications' },
            { step: 2, title: '15-Panel Audit' },
            { step: 3, title: 'Valuation' },
          ].map((item) => (
            <div key={item.step} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  currentStep === item.step
                    ? 'bg-blue-600 text-white shadow-[0_0_20px_#0071e3]'
                    : currentStep > item.step
                    ? 'bg-emerald-500 text-black'
                    : 'bg-white/10 text-neutral-400'
                }`}
              >
                {currentStep > item.step ? '✓' : item.step}
              </div>
              <span
                className={`text-xs font-semibold tracking-wide ${
                  currentStep === item.step ? 'text-white' : 'text-neutral-500'
                }`}
              >
                {item.title}
              </span>
              {item.step < 3 && <div className="w-8 h-[1px] bg-white/15 mx-1" />}
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Multi-step Form with Framer Motion AnimatePresence */}
        <AnimatePresence mode="wait">
          
          {/* STEP 1: VEHICLE SPECIFICATIONS */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 sm:p-12 rounded-[36px] bg-neutral-900/75 backdrop-blur-3xl border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.15)]"
            >
              <div className="mb-8">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-400">
                  Step 1 of 2
                </span>
                <h3 className="text-3xl font-extrabold text-white tracking-appleHeader mt-1">
                  Vehicle Specifications
                </h3>
                <p className="text-sm text-neutral-400 mt-1">
                  Specify registration provenance, mechanical trim, and odometer reading.
                </p>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">
                    Make / Manufacturer
                  </label>
                  <select
                    value={make}
                    onChange={(e) => {
                      const newMake = e.target.value;
                      setField('make', newMake);
                      const available = POPULAR_MODELS[newMake] || ['Corolla'];
                      setField('model', available[0] || 'Corolla');
                    }}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-4 py-3.5 text-sm focus:border-blue-500 focus:bg-white/10 outline-none transition-all"
                  >
                    {POPULAR_MAKES.map((m) => (
                      <option key={m} value={m} className="bg-neutral-900 text-white">
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">
                    Model
                  </label>
                  <select
                    value={model}
                    onChange={(e) => setField('model', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-4 py-3.5 text-sm focus:border-blue-500 focus:bg-white/10 outline-none transition-all"
                  >
                    {modelsList.map((m) => (
                      <option key={m} value={m} className="bg-neutral-900 text-white">
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">
                    Model Year
                  </label>
                  <input
                    type="number"
                    min={2000}
                    max={2026}
                    value={year}
                    onChange={(e) => setField('year', parseInt(e.target.value) || 2021)}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-4 py-3.5 text-sm focus:border-blue-500 focus:bg-white/10 outline-none transition-all font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">
                    Mileage (km)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={500000}
                    step={1000}
                    value={mileage}
                    onChange={(e) => setField('mileage', parseFloat(e.target.value) || 0)}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-4 py-3.5 text-sm focus:border-blue-500 focus:bg-white/10 outline-none transition-all font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">
                    Registration City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setField('city', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-4 py-3.5 text-sm focus:border-blue-500 focus:bg-white/10 outline-none transition-all"
                  >
                    {PAKISTANI_CITIES.map((c) => (
                      <option key={c} value={c} className="bg-neutral-900 text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">
                    Transmission
                  </label>
                  <select
                    value={transmission}
                    onChange={(e) => setField('transmission', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-4 py-3.5 text-sm focus:border-blue-500 focus:bg-white/10 outline-none transition-all"
                  >
                    <option value="Automatic" className="bg-neutral-900 text-white">Automatic</option>
                    <option value="Manual" className="bg-neutral-900 text-white">Manual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">
                    Variant / Trim (Optional)
                  </label>
                  <input
                    type="text"
                    value={useValuationStore.getState().variant}
                    onChange={(e) => setField('variant', e.target.value)}
                    placeholder="e.g. 1.8 Altis Grande CVT"
                    className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-4 py-3.5 text-sm focus:border-blue-500 focus:bg-white/10 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-8 py-4 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm tracking-tight transition-all duration-200 shadow-[0_0_25px_rgba(0,113,227,0.4)] flex items-center gap-2"
                >
                  <span>Proceed to 15-Panel Audit</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: 15-PANEL AUDIT CHASSIS */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 sm:p-12 rounded-[36px] bg-neutral-900/75 backdrop-blur-3xl border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.15)]"
            >
              <div id="audit-chassis" className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-400">
                    Step 2 of 2
                  </span>
                  <h3 className="text-3xl font-extrabold text-white tracking-appleHeader mt-1">
                    The 15-Panel Body Audit
                  </h3>
                  <p className="text-sm text-neutral-400 mt-1">
                    Click any zone on the car below to tag Genuine, Touch-up, Poteen, or Replaced.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const panels = { ...useValuationStore.getState().panelConditions };
                      Object.keys(panels).forEach((k) => (panels[k] = 'Genuine'));
                      setField('panelConditions', panels);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-all"
                  >
                    Reset All Genuine
                  </button>
                </div>
              </div>

              {/* Photorealistic Interactive Chassis */}
              <InteractiveCarChassis />

              <div className="flex justify-between items-center mt-12 pt-6 border-t border-white/10">
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/5 hover:bg-white/10 text-neutral-300 text-sm font-medium transition-all"
                >
                  <ChevronLeft size={16} />
                  <span>Back to Specs</span>
                </button>

                <button
                  type="button"
                  onClick={submitValuation}
                  disabled={isLoading}
                  className="px-9 py-4 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm tracking-tight transition-all duration-200 shadow-[0_0_30px_rgba(0,113,227,0.5)] flex items-center gap-2.5 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Computing Precision Value...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>Calculate Fair Valuation</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: VALUATION RESULT DASHBOARD */}
          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <ValuationResult />
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </section>
  );
};
