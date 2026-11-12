import React from 'react';
import { PredictionResult, SimilarListing } from '../lib/api';
import { SimilarListingsCarousel } from './SimilarListingsCarousel';

interface ResultsDashboardProps {
  result: PredictionResult;
  similarListings: SimilarListing[];
  loadingSimilar?: boolean;
  onReset: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  result,
  similarListings,
  loadingSimilar,
  onReset
}) => {
  const isTotalGen = result.audit_summary.is_total_genuine;
  const isAcc = result.audit_summary.accidental;
  const genBench = result.benchmark_genuine;

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in">
      
      {/* Top Banner Card */}
      <div className="relative overflow-hidden p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 border border-slate-800 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <span className="text-xs font-bold tracking-widest text-blue-400 uppercase">
              PakValuate Pro • Machine-Learning Valuation
            </span>
            <h2 className="text-2xl font-bold text-white mt-1">Certified Market Estimate</h2>
          </div>

          <div>
            {isTotalGen ? (
              <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                ✨ Total Genuine Condition
              </span>
            ) : isAcc ? (
              <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                ⚠️ Structural / Accidental Repairs
              </span>
            ) : (
              <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                🎨 {result.audit_summary.total_pieces_damaged} Panels Touched / Repaired
              </span>
            )}
          </div>
        </div>

        {/* Dramatic Price Display */}
        <div className="text-center py-6 bg-slate-950/60 backdrop-blur-2xl rounded-2xl border border-slate-800/80">
          <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
            Estimated Fair Market Value
          </span>
          <div className="text-5xl sm:text-6xl font-extrabold font-mono text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300 my-2">
            {result.price_formatted}
          </div>
          <div className="text-base font-mono text-slate-400">
            {result.price_pkr_formatted}
          </div>
        </div>

        {/* Fair Price Negotiation Range */}
        <div className="mt-6 p-4 rounded-xl bg-slate-950/40 border border-slate-800/60">
          <div className="flex justify-between text-xs font-semibold text-slate-300 mb-2">
            <span>Fair Negotiation Window</span>
            <span className="text-blue-400 font-mono">{result.range.lacs_formatted}</span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden relative">
            <div className="h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full w-3/5 mx-auto" />
          </div>
          <div className="flex justify-between text-[11px] text-slate-500 mt-1.5">
            <span>Aggressive Buyer</span>
            <span>Balanced Market Price</span>
            <span>Premium Seller</span>
          </div>
        </div>

        {/* Depreciation Impact Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/60">
            <span className="text-xs text-slate-400">Total Genuine Baseline</span>
            <div className="text-lg font-bold font-mono text-slate-200 mt-1">
              {genBench.formatted}
            </div>
            <span className="text-[11px] text-slate-500">Benchmark if 100% original</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/60">
            <span className="text-xs text-slate-400">Repair Depreciation</span>
            <div className={`text-lg font-bold font-mono mt-1 ${genBench.condition_loss_pkr > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {genBench.condition_loss_pkr > 0 ? `- Rs. ${genBench.condition_loss_lacs} Lacs` : 'Rs. 0.00 (Zero)'}
            </div>
            <span className="text-[11px] text-slate-500">Value lost to repaints/parts</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/60">
            <span className="text-xs text-slate-400">Market Retention</span>
            <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
              {(100 - genBench.depreciation_percent).toFixed(1)}%
            </div>
            <span className="text-[11px] text-slate-500">Retained value vs mint</span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="px-5 py-2.5 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors border border-slate-700"
          >
            ← Value Another Vehicle
          </button>
        </div>
      </div>

      {/* Similar Live Listings Carousel */}
      <SimilarListingsCarousel listings={similarListings} loading={loadingSimilar} />

    </div>
  );
};

