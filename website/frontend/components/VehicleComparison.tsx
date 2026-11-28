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
    <section id="compare-section" className="relative py-24 px-6 bg-[#fbfbfd] overflow-hidden border-t border-black/[0.08]">
      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/[0.04] border border-black/10 text-[#515154] text-xs font-semibold tracking-wider uppercase mb-4 shadow-sm">
            <ArrowRightLeft size={13} className="text-[#0071e3]" />
            <span>Head-to-Head Analysis • Dual Model Benchmarks</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#1d1d1f] tracking-appleHeader">
            Compare Pakistani Models.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1d1d1f] via-[#434346] to-[#86868b]">
              Decide with algorithmic confidence.
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6e6e73] max-w-2xl mx-auto">
            Evaluate resale liquidity, PakWheels dealer asking prices, and OLX cash trade demand between any two popular Pakistani vehicles.
          </p>
        </div>

        {/* Selector Row */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <div className="w-full sm:w-72">
            <label className="block text-[11px] font-bold text-[#86868b] uppercase tracking-widest mb-2">
              Primary Vehicle
            </label>
            <select
              value={model1}
              onChange={(e) => setModel1(e.target.value)}
              className="w-full bg-white border border-neutral-300 text-[#1d1d1f] rounded-2xl px-4 py-3 text-sm focus:border-[#0071e3] outline-none transition-all shadow-sm"
            >
              {COMPARABLE_MODELS.map((m) => (
                <option key={m} value={m} disabled={m === model2}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="w-10 h-10 rounded-full bg-black/[0.06] border border-black/10 flex items-center justify-center font-bold text-xs text-[#1d1d1f] shadow-sm">
            VS
          </div>

          <div className="w-full sm:w-72">
            <label className="block text-[11px] font-bold text-[#86868b] uppercase tracking-widest mb-2">
              Compare Against
            </label>
            <select
              value={model2}
              onChange={(e) => setModel2(e.target.value)}
              className="w-full bg-white border border-neutral-300 text-[#1d1d1f] rounded-2xl px-4 py-3 text-sm focus:border-[#0071e3] outline-none transition-all shadow-sm"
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
              className="rounded-[32px] bg-white border border-neutral-200/90 p-8 shadow-[0_15px_40px_rgba(0,0,0,0.06)] relative overflow-hidden"
            >
              <div className="text-[11px] font-mono text-[#0071e3] uppercase tracking-widest mb-1 font-semibold">
                Candidate 01
              </div>
              <h3 className="text-2xl font-bold text-[#1d1d1f] tracking-tight mb-4">
                {data.model_1.name}
              </h3>

              <div className="p-4 rounded-2xl bg-[#fbfbfd] border border-neutral-200 mb-6">
                <span className="text-xs text-[#86868b]">Average Fair Market Price</span>
                <div className="text-3xl font-extrabold text-[#1d1d1f] font-mono mt-0.5">
                  Rs. {data.model_1.average_market_price}
                </div>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                  <span className="text-[#6e6e73] flex items-center gap-1.5">
                    <Sparkles size={13} className="text-[#0071e3]" /> PakWheels Asking Range
                  </span>
                  <span className="font-mono font-semibold text-[#1d1d1f]">
                    {data.model_1.pakwheels_asking_lacs}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                  <span className="text-[#6e6e73] flex items-center gap-1.5">
                    <Zap size={13} className="text-teal-600" /> OLX Quick Cash Sale
                  </span>
                  <span className="font-mono font-semibold text-[#1d1d1f]">
                    {data.model_1.olx_cash_lacs}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                  <span className="text-[#6e6e73] flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-emerald-600" /> Secondary Market Liquidity
                  </span>
                  <span className="font-semibold text-emerald-700">
                    {data.model_1.resale_liquidity}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                  <span className="text-[#6e6e73] flex items-center gap-1.5">
                    <TrendingDown size={13} className="text-amber-600" /> 5-Year Depreciation Rate
                  </span>
                  <span className="font-mono font-semibold text-amber-800">
                    {data.model_1.depreciation_5yr}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2">
                  <span className="text-[#6e6e73] flex items-center gap-1.5">
                    <Wrench size={13} className="text-purple-600" /> Maintenance & Parts Spread
                  </span>
                  <span className="font-semibold text-[#1d1d1f]">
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
              className="rounded-[32px] bg-white border border-neutral-200/90 p-8 shadow-[0_15px_40px_rgba(0,0,0,0.06)] relative overflow-hidden"
            >
              <div className="text-[11px] font-mono text-purple-600 uppercase tracking-widest mb-1 font-semibold">
                Candidate 02
              </div>
              <h3 className="text-2xl font-bold text-[#1d1d1f] tracking-tight mb-4">
                {data.model_2.name}
              </h3>

              <div className="p-4 rounded-2xl bg-[#fbfbfd] border border-neutral-200 mb-6">
                <span className="text-xs text-[#86868b]">Average Fair Market Price</span>
                <div className="text-3xl font-extrabold text-[#1d1d1f] font-mono mt-0.5">
                  Rs. {data.model_2.average_market_price}
                </div>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                  <span className="text-[#6e6e73] flex items-center gap-1.5">
                    <Sparkles size={13} className="text-[#0071e3]" /> PakWheels Asking Range
                  </span>
                  <span className="font-mono font-semibold text-[#1d1d1f]">
                    {data.model_2.pakwheels_asking_lacs}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                  <span className="text-[#6e6e73] flex items-center gap-1.5">
                    <Zap size={13} className="text-teal-600" /> OLX Quick Cash Sale
                  </span>
                  <span className="font-mono font-semibold text-[#1d1d1f]">
                    {data.model_2.olx_cash_lacs}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                  <span className="text-[#6e6e73] flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-emerald-600" /> Secondary Market Liquidity
                  </span>
                  <span className="font-semibold text-emerald-700">
                    {data.model_2.resale_liquidity}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                  <span className="text-[#6e6e73] flex items-center gap-1.5">
                    <TrendingDown size={13} className="text-amber-600" /> 5-Year Depreciation Rate
                  </span>
                  <span className="font-mono font-semibold text-amber-800">
                    {data.model_2.depreciation_5yr}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2">
                  <span className="text-[#6e6e73] flex items-center gap-1.5">
                    <Wrench size={13} className="text-purple-600" /> Maintenance & Parts Spread
                  </span>
                  <span className="font-semibold text-[#1d1d1f]">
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
            className="mt-8 p-6 rounded-2xl bg-blue-50/70 border border-blue-200 text-center shadow-sm"
          >
            <div className="text-[11px] font-bold text-[#0071e3] uppercase tracking-widest mb-1.5">
              Market Intelligence Verdict
            </div>
            <p className="text-sm text-[#1d1d1f] max-w-3xl mx-auto leading-relaxed">
              {data.verdict.recommendation}
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default VehicleComparison;
