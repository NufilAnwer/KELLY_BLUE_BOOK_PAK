'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useValuationStore } from '../lib/store';
import { CarBodyScanner } from './CarBodyScanner';
import { ValuationResult } from './ValuationResult';
import { ChevronRight, ChevronLeft, Sparkles, AlertCircle, Gauge, Fuel } from 'lucide-react';

const POPULAR_MAKES = ['Toyota', 'Honda', 'Suzuki', 'KIA', 'Hyundai', 'Changan', 'MG', 'Nissan'];
const POPULAR_MODELS: Record<string, string[]> = {
  Toyota: ['Corolla', 'Yaris', 'Fortuner', 'Hilux', 'Prius', 'Prado', 'Land Cruiser'],
  Honda: ['Civic', 'City', 'BR-V', 'Vezel', 'Accord'],
  Suzuki: ['Alto', 'Cultus', 'Wagon R', 'Swift', 'Mehran', 'Bolan'],
  KIA: ['Sportage', 'Picanto', 'Stonic', 'Sorento'],
  Hyundai: ['Tucson', 'Elantra', 'Sonata', 'Santa Fe'],
  Changan: ['Alsvin', 'Oshan X7', 'Karvaan'],
  MG: ['HS', 'ZS EV'],
  Nissan: ['Dayz', 'Note', 'Juke', 'Sunny'],
};

interface VariantSpec {
  name: string;
  engine_cc: number;
  fuel_type: string;
  transmission: 'Automatic' | 'Manual';
}

const MODEL_VARIANTS_MAP: Record<string, VariantSpec[]> = {
  Corolla: [
    { name: 'Altis Grande 1.8 CVT', engine_cc: 1800, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Altis 1.6 Automatic', engine_cc: 1600, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Altis 1.6 Manual', engine_cc: 1600, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'GLi 1.3 Automatic', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'GLi 1.3 Manual', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'XLi 1.3 Manual', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'Altis 1.8 Manual', engine_cc: 1800, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Civic: [
    { name: 'RS Turbo 1.5 (11th Gen)', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Oriel 1.5 Turbo (11th Gen)', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.8 i-VTEC Oriel (X)', engine_cc: 1800, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.5 Turbo RS (10th Gen)', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Rebirth 1.8 VTi Oriel', engine_cc: 1800, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Reborn 1.8 Prosmatec', engine_cc: 1800, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  City: [
    { name: '1.5 Aspire CVT', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.5 Aspire MT', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: '1.2 LS CVT', engine_cc: 1200, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.2 LS MT', engine_cc: 1200, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: '1.3 i-VTEC Prosmatec', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.3 i-VTEC Manual', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'i-DSI 1.3', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Alto: [
    { name: 'VXL AGS', engine_cc: 660, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'VXR', engine_cc: 660, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'VX', engine_cc: 660, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Cultus: [
    { name: 'Auto Gear Shift (AGS)', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'VXL', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'VXR', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'Euro II (Old Shape)', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Yaris: [
    { name: '1.5 ATIV X CVT', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.3 ATIV CVT', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.3 GLi MT', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: '1.3 ATIV MT', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Sportage: [
    { name: 'AWD', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'FWD', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Alpha', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Black Edition AWD', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Tucson: [
    { name: 'AWD', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'FWD', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Swift: [
    { name: 'GLX CVT', engine_cc: 1200, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'GL CVT', engine_cc: 1200, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'GL Manual', engine_cc: 1200, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'DLX 1.3 Automatic', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Fortuner: [
    { name: '2.8 Sigma 4 (Diesel 4x4)', engine_cc: 2800, fuel_type: 'Diesel', transmission: 'Automatic' },
    { name: '2.7 V (Petrol 4x4)', engine_cc: 2700, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '2.7 G (Petrol 4x2)', engine_cc: 2700, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Legender 2.8 Diesel', engine_cc: 2800, fuel_type: 'Diesel', transmission: 'Automatic' },
  ],
  Hilux: [
    { name: 'Revo Rocco 2.8', engine_cc: 2800, fuel_type: 'Diesel', transmission: 'Automatic' },
    { name: 'Revo V 2.8 Automatic', engine_cc: 2800, fuel_type: 'Diesel', transmission: 'Automatic' },
    { name: 'Revo G 2.8 Manual', engine_cc: 2800, fuel_type: 'Diesel', transmission: 'Manual' },
  ],
  'Wagon R': [
    { name: 'VXL', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'AGS', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'VXR', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Mehran: [
    { name: 'VXR Euro II', engine_cc: 800, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'VX Euro II', engine_cc: 800, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Alsvin: [
    { name: '1.5 Lumiere DCT', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.5 Comfort DCT', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.3 Comfort MT', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  'Oshan X7': [
    { name: 'FutureSense 1.5 Turbo', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Comfort 1.5 Turbo', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  HS: [
    { name: '1.5 Turbo Trophy', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Essence 1.5 Turbo', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Elantra: [
    { name: '2.0 GLS', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.6 GL', engine_cc: 1600, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Sonata: [
    { name: '2.5', engine_cc: 2500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '2.0', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Picanto: [
    { name: '1.0 Automatic', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.0 Manual', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Stonic: [
    { name: 'EX+ 1.4', engine_cc: 1400, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'EX 1.4', engine_cc: 1400, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Dayz: [
    { name: 'Highway Star G Turbo', engine_cc: 660, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'X', engine_cc: 660, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Prius: [
    { name: '1.8 S Touring Hybrid', engine_cc: 1800, fuel_type: 'Hybrid', transmission: 'Automatic' },
    { name: '1.8 A Premium Hybrid', engine_cc: 1800, fuel_type: 'Hybrid', transmission: 'Automatic' },
  ],
  Vezel: [
    { name: 'Hybrid Z', engine_cc: 1500, fuel_type: 'Hybrid', transmission: 'Automatic' },
    { name: 'Hybrid RS', engine_cc: 1500, fuel_type: 'Hybrid', transmission: 'Automatic' },
  ],
};

const COMMON_ENGINE_SIZES = [660, 800, 1000, 1200, 1300, 1500, 1600, 1800, 2000, 2400, 2700, 2800];
const PAKISTANI_CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Gujranwala', 'Sialkot'];




export const ValuationWizard: React.FC = () => {
  const {
    currentStep,
    nextStep,
    prevStep,
    make,
    model,
    variant,
    year,
    mileage,
    engine_cc,
    fuel_type,
    transmission,
    city,
    carImageUrl,
    isLoading,
    error,
    setField,
    fetchDynamicImage,
    submitValuation,
  } = useValuationStore();

  useEffect(() => {
    fetchDynamicImage(make, model);
  }, [make, model, fetchDynamicImage]);

  const modelsList = POPULAR_MODELS[make] || ['Corolla', 'Civic', 'City', 'Alto', 'Sportage'];
  const variantsList = MODEL_VARIANTS_MAP[model] || [
    { name: 'Standard / Base', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Automatic Full Option', engine_cc: 1600, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Manual', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
  ];

  // Handler when user selects a different Model
  const handleModelChange = (newModel: string) => {
    setField('model', newModel);
    const variants = MODEL_VARIANTS_MAP[newModel];
    if (variants && variants.length > 0) {
      const first = variants[0];
      setField('variant', first.name);
      setField('engine_cc', first.engine_cc);
      setField('fuel_type', first.fuel_type);
      setField('transmission', first.transmission);
    }
  };

  // Handler when user selects a specific Variant / Trim
  const handleVariantChange = (selectedVariantName: string) => {
    setField('variant', selectedVariantName);
    const matched = variantsList.find((v) => v.name === selectedVariantName);
    if (matched) {
      setField('engine_cc', matched.engine_cc);
      setField('fuel_type', matched.fuel_type);
      setField('transmission', matched.transmission);
    }
  };

  return (
    <section id="studio-section" className="relative min-h-screen py-24 px-6 overflow-hidden bg-[#fbfbfd]">
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={carImageUrl || 'base-bg'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.08 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={carImageUrl || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=85&w=2560&auto=format&fit=crop'}
              alt="Dynamic Car Canvas"
              fill
              sizes="100vw"
              className="object-cover object-center filter blur-xl scale-110"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-[#fbfbfd]/80 via-transparent to-[#fbfbfd]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Step Indicator Header */}
        <div className="flex items-center justify-center gap-3 mb-10">
          {[
            { step: 1, title: 'Specifications' },
            { step: 2, title: '15-Panel Audit' },
            { step: 3, title: 'Valuation' },
          ].map((item) => (
            <div key={item.step} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  currentStep === item.step
                    ? 'bg-[#1d1d1f] text-white shadow-md'
                    : currentStep > item.step
                    ? 'bg-emerald-600 text-white'
                    : 'bg-black/[0.06] text-[#86868b]'
                }`}
              >
                {currentStep > item.step ? '✓' : item.step}
              </div>
              <span
                className={`text-xs font-semibold tracking-wide ${
                  currentStep === item.step ? 'text-[#1d1d1f]' : 'text-[#86868b]'
                }`}
              >
                {item.title}
              </span>
              {item.step < 3 && <div className="w-8 h-[1px] bg-black/10 mx-1" />}
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Multi-step Form */}
        <AnimatePresence mode="wait">
          {/* STEP 1: VEHICLE SPECIFICATIONS */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 sm:p-12 rounded-[36px] bg-white border border-neutral-200/90 shadow-[0_20px_60px_rgba(0,0,0,0.06)]"
            >
              <div className="mb-8">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0071e3]">
                  Step 1 of 2
                </span>
                <h3 className="text-3xl font-extrabold text-[#1d1d1f] tracking-appleHeader mt-1">
                  Vehicle Specifications
                </h3>
                <p className="text-sm text-[#6e6e73] mt-1">
                  Select your exact vehicle model, trim variant, engine capacity, and mileage usage.
                </p>
              </div>

              {/* Row 1: Make & Model */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-[#1d1d1f] mb-2">
                    Make / Manufacturer
                  </label>
                  <select
                    value={make}
                    onChange={(e) => {
                      const newMake = e.target.value;
                      setField('make', newMake);
                      const available = POPULAR_MODELS[newMake] || ['Corolla'];
                      handleModelChange(available[0] || 'Corolla');
                    }}
                    className="w-full bg-[#fbfbfd] border border-neutral-200 text-[#1d1d1f] rounded-2xl px-4 py-3.5 text-sm focus:border-[#0071e3] focus:bg-white outline-none transition-all shadow-sm font-medium"
                  >
                    {POPULAR_MAKES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1d1d1f] mb-2">
                    Vehicle Model
                  </label>
                  <select
                    value={model}
                    onChange={(e) => handleModelChange(e.target.value)}
                    className="w-full bg-[#fbfbfd] border border-neutral-200 text-[#1d1d1f] rounded-2xl px-4 py-3.5 text-sm focus:border-[#0071e3] focus:bg-white outline-none transition-all shadow-sm font-medium"
                  >
                    {modelsList.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Dynamic Variant / Trim Selection with Auto-Config */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-semibold text-[#1d1d1f]">
                      Variant / Trim Package
                    </label>
                    <span className="text-[11px] text-[#0071e3] font-medium">
                      Pakistani Spec Trims
                    </span>
                  </div>
                  <select
                    value={variant}
                    onChange={(e) => handleVariantChange(e.target.value)}
                    className="w-full bg-[#fbfbfd] border border-neutral-200 text-[#1d1d1f] rounded-2xl px-4 py-3.5 text-sm focus:border-[#0071e3] focus:bg-white outline-none transition-all shadow-sm font-medium"
                  >
                    {variantsList.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name} ({v.engine_cc}cc • {v.fuel_type})
                      </option>
                    ))}
                    <option value="Custom / Other">Custom / Other Trim</option>
                  </select>
                </div>

                {/* Engine Capacity (CC) with Quick Preset Suggestions */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-semibold text-[#1d1d1f] flex items-center gap-1.5">
                      <Gauge size={13} className="text-[#0071e3]" />
                      <span>Engine Capacity (CC)</span>
                    </label>
                    <span className="text-[11px] text-[#6e6e73] font-mono">
                      {engine_cc || 1300} cc
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min={600}
                      max={5700}
                      step={50}
                      value={engine_cc || 1300}
                      onChange={(e) => setField('engine_cc', parseInt(e.target.value) || 1300)}
                      className="w-full bg-[#fbfbfd] border border-neutral-200 text-[#1d1d1f] rounded-2xl px-4 py-3.5 text-sm focus:border-[#0071e3] focus:bg-white outline-none transition-all font-mono shadow-sm"
                    />
                  </div>

                  {/* Quick CC Preset Pills */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[660, 1000, 1200, 1300, 1500, 1600, 1800, 2000, 2800].map((cc) => (
                      <button
                        key={cc}
                        type="button"
                        onClick={() => setField('engine_cc', cc)}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-md border transition-all ${
                          engine_cc === cc
                            ? 'bg-[#1d1d1f] text-white border-[#1d1d1f]'
                            : 'bg-black/[0.03] text-[#6e6e73] border-black/5 hover:border-black/20'
                        }`}
                      >
                        {cc}cc
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 3: Year, Mileage & City */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-[#1d1d1f] mb-2">
                    Model Year
                  </label>
                  <input
                    type="number"
                    min={2000}
                    max={2026}
                    value={year}
                    onChange={(e) => setField('year', parseInt(e.target.value) || 2021)}
                    className="w-full bg-[#fbfbfd] border border-neutral-200 text-[#1d1d1f] rounded-2xl px-4 py-3.5 text-sm focus:border-[#0071e3] focus:bg-white outline-none transition-all font-mono shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1d1d1f] mb-2">
                    Mileage (km)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={500000}
                    step={1000}
                    value={mileage}
                    onChange={(e) => setField('mileage', parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#fbfbfd] border border-neutral-200 text-[#1d1d1f] rounded-2xl px-4 py-3.5 text-sm focus:border-[#0071e3] focus:bg-white outline-none transition-all font-mono shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1d1d1f] mb-2">
                    Registration City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setField('city', e.target.value)}
                    className="w-full bg-[#fbfbfd] border border-neutral-200 text-[#1d1d1f] rounded-2xl px-4 py-3.5 text-sm focus:border-[#0071e3] focus:bg-white outline-none transition-all shadow-sm font-medium"
                  >
                    {PAKISTANI_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 4: Transmission & Fuel Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                <div>
                  <label className="block text-xs font-semibold text-[#1d1d1f] mb-2">
                    Transmission Type
                  </label>
                  <select
                    value={transmission}
                    onChange={(e) => setField('transmission', e.target.value)}
                    className="w-full bg-[#fbfbfd] border border-neutral-200 text-[#1d1d1f] rounded-2xl px-4 py-3.5 text-sm focus:border-[#0071e3] focus:bg-white outline-none transition-all shadow-sm font-medium"
                  >
                    <option value="Automatic">Automatic (CVT / Prosmatec / AGS / DCT)</option>
                    <option value="Manual">Manual Transmission (MT)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1d1d1f] mb-2 flex items-center gap-1.5">
                    <Fuel size={13} className="text-[#0071e3]" />
                    <span>Powertrain / Fuel Type</span>
                  </label>
                  <select
                    value={fuel_type || 'Petrol'}
                    onChange={(e) => setField('fuel_type', e.target.value)}
                    className="w-full bg-[#fbfbfd] border border-neutral-200 text-[#1d1d1f] rounded-2xl px-4 py-3.5 text-sm focus:border-[#0071e3] focus:bg-white outline-none transition-all shadow-sm font-medium"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Hybrid">Hybrid (HEV / e-Power)</option>
                    <option value="Diesel">Diesel</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-8 py-4 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold text-sm tracking-tight transition-all duration-200 shadow-[0_10px_25px_rgba(0,0,0,0.15)] flex items-center gap-2"
                >
                  <span>Proceed to 15-Panel Audit</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: 15-PANEL AUDIT */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 sm:p-12 rounded-[36px] bg-white border border-neutral-200/90 shadow-[0_20px_60px_rgba(0,0,0,0.06)]"
            >
              <div id="audit-chassis" className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0071e3]">
                    Step 2 of 2
                  </span>
                  <h3 className="text-3xl font-extrabold text-[#1d1d1f] tracking-appleHeader mt-1">
                    The 15-Panel Body Audit
                  </h3>
                  <p className="text-sm text-[#6e6e73] mt-1">
                    Auditing <strong className="text-[#1d1d1f]">{year} {make} {model} {variant} ({engine_cc}cc)</strong>. Click any panel to tag condition.
                  </p>
                </div>
              </div>

              {/* Photorealistic Interactive Chassis */}
              <CarBodyScanner />

              <div className="flex justify-between items-center mt-12 pt-6 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex items-center gap-2 px-6 py-3.5 rounded-full bg-black/[0.05] hover:bg-black/[0.08] text-[#1d1d1f] text-sm font-medium transition-all"
                >
                  <ChevronLeft size={16} />
                  <span>Back to Specs</span>
                </button>

                <button
                  type="button"
                  onClick={submitValuation}
                  disabled={isLoading}
                  className="px-9 py-4 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white font-semibold text-sm tracking-tight transition-all duration-200 shadow-[0_10px_25px_rgba(0,113,227,0.3)] flex items-center gap-2.5 disabled:opacity-50"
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
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <ValuationResult />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default ValuationWizard;
