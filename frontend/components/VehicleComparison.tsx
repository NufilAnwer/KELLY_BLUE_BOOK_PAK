'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRightLeft, Sparkles, TrendingDown, Wrench, ShieldCheck, Zap } from 'lucide-react';

const COMPARABLE_MODELS = [
  'Toyota Corolla',
  'Honda Civic',
  'Suzuki Alto',
  'Suzuki Cultus',
  'Honda City',
  'Toyota Yaris',
  'KIA Sportage',
  'Hyundai Tucson',
];

interface ModelComparisonData {
  name: string;
  average_market_price: string;
  pakwheels_asking_lacs: string;
  olx_cash_lacs: string;
  resale_liquidity: string;
  depreciation_5yr: string;
  maintenance_rating: string;
}

interface ComparisonResponse {
  model_1: ModelComparisonData;
  model_2: ModelComparisonData;
  verdict: {
    recommendation: string;
  };
}

export const VehicleComparison: React.FC = () => {
  const [model1, setModel1] = useState('Toyota Corolla');
  const [model2, setModel2] = useState('Honda Civic');
  const [data, setData] = useState<ComparisonResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch(`/api/compare?m1=${encodeURIComponent(model1)}&m2=${encodeURIComponent(model2)}`)
      .then((res) => res.json())
      .then((resData) => {
        if (isMounted) {
          setData(resData);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Comparison error:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [model1, model2]);

  return (
    <section id="compare-section" className="relative py-24 px-6 bg-black overflow-hidden border-t border-white/10">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-neutral-300 text-xs font-semibold tracking-wider uppercase mb-4">
            <ArrowRightLeft size={13} className="text-blue-400" />
            <span>Head-to-Head Analysis • Dual Model Benchmarks</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-appleHeader">
            Compare Pakistani Models.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-200 to-neutral-400">
              Decide with algorithmic confidence.
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-400 max-w-2xl mx-auto">
            Evaluate resale liquidity, PakWheels dealer asking prices, and OLX cash trade demand between any two popular Pakistani vehicles.
          </p>
        </div>

        {/* Selector Row */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <div className="w-full sm:w-72">
            <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-widest mb-2">
              Primary Vehicle
            </label>
            <select
              value={model1}
              onChange={(e) => setModel1(e.target.value)}
              className="w-full bg-neutral-900 border border-white/20 text-white rounded-2xl px-4 py-3 text-sm focus:border-blue-500 outline-none transition-all"
            >
              {COMPARABLE_MODELS.map((m) => (
                <option key={m} value={m} disabled={m === model2}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-bold text-xs text-neutral-300 shadow-lg">
            VS
          </div>

          <div className="w-full sm:w-72">
            <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-widest mb-2">
              Compare Against
            </label>
            <select
              value={model2}
              onChange={(e) => setModel2(e.target.value)}
              className="w-full bg-neutral-900 border border-white/20 text-white rounded-2xl px-4 py-3 text-sm focus:border-blue-500 outline-none transition-all"
            >
              {COMPARABLE_MODELS.map((m) => (
                <option key={m} value={m} disabled={m === model1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Comparison Grid */}
        {data && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Model 1 Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="rounded-[32px] bg-neutral-900/80 backdrop-blur-3xl border border-white/15 p-8 shadow-2xl relative overflow-hidden"
            >
              <div className="text-[11px] font-mono text-blue-400 uppercase tracking-widest mb-1">
                Candidate 01
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight mb-4">
                {data.model_1.name}
              </h3>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 mb-6">
                <span className="text-xs text-neutral-400">Average Fair Market Price</span>
                <div className="text-3xl font-extrabold text-white font-mono mt-0.5">
                  Rs. {data.model_1.average_market_price}
                </div>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Sparkles size={13} className="text-blue-400" /> PakWheels Asking Range
                  </span>
                  <span className="font-mono font-semibold text-white">
                    {data.model_1.pakwheels_asking_lacs}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Zap size={13} className="text-teal-400" /> OLX Quick Cash Sale
                  </span>
                  <span className="font-mono font-semibold text-white">
                    {data.model_1.olx_cash_lacs}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-emerald-400" /> Secondary Market Liquidity
                  </span>
                  <span className="font-semibold text-emerald-400">
                    {data.model_1.resale_liquidity}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <TrendingDown size={13} className="text-amber-400" /> 5-Year Depreciation Rate
                  </span>
                  <span className="font-mono font-semibold text-amber-300">
                    {data.model_1.depreciation_5yr}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Wrench size={13} className="text-purple-400" /> Maintenance & Parts Spread
                  </span>
                  <span className="font-semibold text-neutral-200">
                    {data.model_1.maintenance_rating}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Model 2 Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-[32px] bg-neutral-900/80 backdrop-blur-3xl border border-white/15 p-8 shadow-2xl relative overflow-hidden"
            >
              <div className="text-[11px] font-mono text-purple-400 uppercase tracking-widest mb-1">
                Candidate 02
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight mb-4">
                {data.model_2.name}
              </h3>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 mb-6">
                <span className="text-xs text-neutral-400">Average Fair Market Price</span>
                <div className="text-3xl font-extrabold text-white font-mono mt-0.5">
                  Rs. {data.model_2.average_market_price}
                </div>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Sparkles size={13} className="text-blue-400" /> PakWheels Asking Range
                  </span>
                  <span className="font-mono font-semibold text-white">
                    {data.model_2.pakwheels_asking_lacs}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Zap size={13} className="text-teal-400" /> OLX Quick Cash Sale
                  </span>
                  <span className="font-mono font-semibold text-white">
                    {data.model_2.olx_cash_lacs}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-emerald-400" /> Secondary Market Liquidity
                  </span>
                  <span className="font-semibold text-emerald-400">
                    {data.model_2.resale_liquidity}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <TrendingDown size={13} className="text-amber-400" /> 5-Year Depreciation Rate
                  </span>
                  <span className="font-mono font-semibold text-amber-300">
                    {data.model_2.depreciation_5yr}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Wrench size={13} className="text-purple-400" /> Maintenance & Parts Spread
                  </span>
                  <span className="font-semibold text-neutral-200">
                    {data.model_2.maintenance_rating}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* AI Verdict */}
        {data?.verdict && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-blue-950/40 via-neutral-900/60 to-purple-950/40 border border-white/15 text-center"
          >
            <div className="text-[11px] font-bold text-blue-400 uppercase tracking-widest mb-1.5">
              Market Intelligence Verdict
            </div>
            <p className="text-sm text-neutral-200 max-w-3xl mx-auto leading-relaxed">
              {data.verdict.recommendation}
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default VehicleComparison;

