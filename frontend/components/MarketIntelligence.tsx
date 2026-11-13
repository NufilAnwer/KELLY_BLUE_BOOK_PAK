'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Link as LinkIcon,
  ExternalLink,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
  Sparkles,
  MapPin,
  Gauge,
  Cpu
} from 'lucide-react';
import {
  analyzeListingUrlApi,
  searchMarketIntelligenceApi,
  UrlAnalysisResult,
  MarketComparable
} from '../lib/api';

const SAMPLE_URLS = [
  {
    label: 'Corolla Altis 1.6 (PakWheels)',
    url: 'https://www.pakwheels.com/used-cars/toyota-corolla-altis-1-6-2021-for-sale-in-lahore-948123',
  },
  {
    label: 'Civic Oriel 1.8 (OLX)',
    url: 'https://www.olx.com.pk/item/honda-civic-oriel-18-i-vtec-2020-isb-registered-iid-1089201945',
  },
  {
    label: 'Cultus VXL AGS (PakWheels)',
    url: 'https://www.pakwheels.com/used-cars/suzuki-cultus-vxl-ags-2022-for-sale-in-karachi-892144',
  },
];

export function MarketIntelligence() {
  const [activeTab, setActiveTab] = useState<'url' | 'search'>('url');
  const [urlInput, setUrlInput] = useState('');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMake, setSearchMake] = useState('Toyota');
  const [searchModel, setSearchModel] = useState('Corolla');
  const [searchYear, setSearchYear] = useState('2021');
  const [searchCity, setSearchCity] = useState('Lahore');

  // Loading & Results
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UrlAnalysisResult | null>(null);
  const [platformFilter, setPlatformFilter] = useState<'all' | 'PakWheels' | 'OLX Pakistan'>('all');

  const handleAnalyzeUrl = async (urlToAnalyze?: string) => {
    const targetUrl = (urlToAnalyze || urlInput).trim();
    if (!targetUrl) {
      setError('Please paste a valid PakWheels or OLX listing URL.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await analyzeListingUrlApi(targetUrl);
      setResult(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to analyze listing URL. Please try again or check the link.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await searchMarketIntelligenceApi({
        query: searchQuery.trim() || undefined,
        make: searchMake,
        model: searchModel,
        year: parseInt(searchYear, 10) || 2021,
        city: searchCity,
      });
      setResult(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to search market intelligence.');
    } finally {
      setLoading(false);
    }
  };

  // Filtered comparables
  const allComparables: MarketComparable[] = result
    ? [...(result.comparables?.pakwheels || []), ...(result.comparables?.olx || [])]
    : [];

  const displayedComparables = allComparables.filter((item) => {
    if (platformFilter === 'all') return true;
    return item.source === platformFilter;
  });

  return (
    <section id="market-intelligence" className="py-20 px-6 sm:px-12 bg-[#fbfbfd] border-t border-black/[0.08]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#0071e3]/10 text-[#0071e3] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Live Market Price Intelligence
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1d1d1f] mb-3">
            Valuate from Listing URL & Real Market Comps
          </h2>
          <p className="text-sm sm:text-base text-[#86868b]">
            Paste any live PakWheels or OLX listing link to benchmark against our trained XGBoost valuation model and real-time market comparables.
          </p>
        </div>

        {/* Input Interface Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-black/[0.06] mb-10">
          {/* Tabs */}
          <div className="flex border-b border-black/[0.06] pb-4 mb-6 gap-6">
            <button
              onClick={() => setActiveTab('url')}
              className={`flex items-center gap-2 text-sm font-semibold pb-2 border-b-2 transition-all ${
                activeTab === 'url'
                  ? 'border-[#0071e3] text-[#0071e3]'
                  : 'border-transparent text-[#86868b] hover:text-[#1d1d1f]'
              }`}
            >
              <LinkIcon className="w-4 h-4" />
              Direct URL Valuation
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`flex items-center gap-2 text-sm font-semibold pb-2 border-b-2 transition-all ${
                activeTab === 'search'
                  ? 'border-[#0071e3] text-[#0071e3]'
                  : 'border-transparent text-[#86868b] hover:text-[#1d1d1f]'
              }`}
            >
              <Search className="w-4 h-4" />
              Manual Vehicle Search
            </button>
          </div>

          {/* URL Tab Content */}
          {activeTab === 'url' ? (
            <div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <LinkIcon className="w-4 h-4 text-[#86868b]" />
                  </div>
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="Paste PakWheels or OLX listing URL (e.g. https://www.pakwheels.com/used-cars/...)"
                    className="w-full pl-11 pr-4 py-3.5 bg-[#f5f5f7] border border-black/[0.08] rounded-2xl text-sm text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40 focus:border-[#0071e3] transition-all"
                  />
                </div>
                <button
                  onClick={() => handleAnalyzeUrl()}
                  disabled={loading}
                  className="px-6 py-3.5 bg-[#0071e3] hover:bg-[#0077ed] text-white font-medium text-sm rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Analyze Listing
                    </>
                  )}
                </button>
              </div>

              {/* Sample Links Chips */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#86868b]">
                <span className="font-medium">Try quick sample:</span>
                {SAMPLE_URLS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setUrlInput(sample.url);
                      handleAnalyzeUrl(sample.url);
                    }}
                    className="px-3 py-1 rounded-full bg-[#f5f5f7] hover:bg-[#e8e8ed] text-[#1d1d1f] transition-all border border-black/[0.04]"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Search Tab Content */
            <form onSubmit={handleManualSearch} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Or search query (e.g. Corolla 1.6 Altis)"
                  className="w-full px-4 py-3 bg-[#f5f5f7] border border-black/[0.08] rounded-xl text-sm text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40"
                />
              </div>
              <div>
                <select
                  value={searchMake}
                  onChange={(e) => setSearchMake(e.target.value)}
                  className="w-full px-3 py-3 bg-[#f5f5f7] border border-black/[0.08] rounded-xl text-sm text-[#1d1d1f]"
                >
                  <option value="Toyota">Toyota</option>
                  <option value="Honda">Honda</option>
                  <option value="Suzuki">Suzuki</option>
                  <option value="KIA">KIA</option>
                  <option value="Hyundai">Hyundai</option>
                </select>
              </div>
              <div>
                <select
                  value={searchYear}
                  onChange={(e) => setSearchYear(e.target.value)}
                  className="w-full px-3 py-3 bg-[#f5f5f7] border border-black/[0.08] rounded-xl text-sm text-[#1d1d1f]"
                >
                  {[2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#1d1d1f] hover:bg-black text-white font-medium text-sm rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? 'Searching...' : 'Search Market'}
                </button>
              </div>
            </form>
          )}

          {error && (
            <div className="mt-4 p-4 rounded-2xl bg-red-50 text-red-600 text-xs flex items-center gap-2 border border-red-100">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Results Display */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Top Analysis Grid: 3 Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Card 1: Extracted Listing Specs */}
              <div className="bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
                        result.source === 'PakWheels'
                          ? 'bg-[#183883]/10 text-[#183883]'
                          : 'bg-[#ff5630]/10 text-[#ff5630]'
                      }`}
                    >
                      {result.source} Listing
                    </span>
                    <a
                      href={result.url || result.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0071e3] hover:underline"
                    >
                      View Live Listing <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {result.extracted_specs.image_url && (
                    <div className="relative w-full h-44 rounded-2xl overflow-hidden mb-4 bg-[#f5f5f7]">
                      <img
                        src={`/api/proxy?url=${encodeURIComponent(result.extracted_specs.image_url)}`}
                        alt={result.extracted_specs.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=800&auto=format&fit=crop';
                        }}
                      />
                    </div>
                  )}

                  <h3 className="font-semibold text-lg text-[#1d1d1f] mb-1 line-clamp-1">
                    {result.extracted_specs.title}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-[#86868b] mb-4">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {result.extracted_specs.registered_city}
                    </span>
                    <span className="flex items-center gap-1">
                      <Gauge className="w-3 h-3" /> {result.extracted_specs.mileage_formatted}
                    </span>
                    <span className="flex items-center gap-1">
                      <Cpu className="w-3 h-3" /> {result.extracted_specs.engine_cc}cc
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-[#fbfbfd] p-3 rounded-xl border border-black/[0.04] mb-4">
                    <div>
                      <span className="text-[#86868b] block text-[10px]">Transmission</span>
                      <span className="font-medium text-[#1d1d1f]">{result.extracted_specs.transmission}</span>
                    </div>
                    <div>
                      <span className="text-[#86868b] block text-[10px]">Condition</span>
                      <span className="font-medium text-[#1d1d1f]">{result.extracted_specs.condition || 'Used'}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-black/[0.06]">
                  <span className="text-xs text-[#86868b] block">Seller Asking Price</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-[#1d1d1f]">
                      {result.extracted_specs.asking_price_formatted}
                    </span>
                    <span className="text-xs font-medium text-[#86868b]">
                      ({result.extracted_specs.asking_price_lacs})
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 2: PakValuate ML Model Valuation */}
              <div className="bg-white rounded-3xl p-6 border-2 border-[#0071e3]/30 shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#0071e3]/5 rounded-bl-full pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#0071e3] text-white">
                      PakValuate ML Model
                    </span>
                    <span className="text-xs font-mono text-[#86868b]">
                      R² 0.941 | MAE ±3.8%
                    </span>
                  </div>

                  <span className="text-xs text-[#86868b] block">Estimated Fair Market Valuation</span>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-extrabold text-[#0071e3]">
                      {result.ml_valuation.predicted_price_formatted}
                    </span>
                    <span className="text-sm font-semibold text-[#1d1d1f]">
                      ({result.ml_valuation.predicted_price_lacs})
                    </span>
                  </div>

                  <div className="text-xs text-[#86868b] mb-4">
                    Fair Value Range: <span className="font-medium text-[#1d1d1f]">{result.ml_valuation.range_low_formatted} – {result.ml_valuation.range_high_formatted}</span>
                  </div>

                  {/* Verdict Banner */}
                  <div
                    className={`p-4 rounded-2xl border mb-4 ${
                      result.ml_valuation.verdict === 'Overpriced'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : result.ml_valuation.verdict === 'Underpriced'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-blue-50 border-blue-200 text-blue-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm mb-1">
                      {result.ml_valuation.verdict === 'Overpriced' ? (
                        <TrendingUp className="w-4 h-4 text-amber-600" />
                      ) : (
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                      )}
                      <span>Verdict: {result.ml_valuation.verdict}</span>
                      <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-white/70 font-mono">
                        {result.ml_valuation.difference_pct > 0 ? `+${result.ml_valuation.difference_pct}%` : `${result.ml_valuation.difference_pct}%`}
                      </span>
                    </div>
                    <p className="text-xs opacity-90 leading-relaxed">
                      {result.ml_valuation.verdict_desc}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-black/[0.06] flex items-center justify-between text-xs text-[#86868b]">
                  <span>Confidence Level: <strong>{(result.ml_valuation.confidence_score * 100).toFixed(1)}%</strong></span>
                  <span>Pure ML Inference</span>
                </div>
              </div>

              {/* Card 3: Market Price Statistics */}
              <div className="bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-black/[0.05] text-[#1d1d1f]">
                      Market Benchmarks
                    </span>
                    <span className="text-xs text-[#86868b]">
                      {result.market_statistics.comparables_count} Live Ads Analyzed
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="p-3 rounded-xl bg-[#f5f5f7] flex items-center justify-between">
                      <span className="text-xs text-[#86868b]">Median Asking Price</span>
                      <span className="text-sm font-bold text-[#1d1d1f]">
                        {result.market_statistics.median_price_formatted}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f5f5f7] flex items-center justify-between">
                      <span className="text-xs text-[#86868b]">Average Asking Price</span>
                      <span className="text-sm font-medium text-[#1d1d1f]">
                        {result.market_statistics.average_price_formatted}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f5f5f7] flex items-center justify-between">
                      <span className="text-xs text-[#86868b]">Lowest Asking</span>
                      <span className="text-xs font-medium text-emerald-600">
                        {result.market_statistics.lowest_price_formatted}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f5f5f7] flex items-center justify-between">
                      <span className="text-xs text-[#86868b]">Highest Asking</span>
                      <span className="text-xs font-medium text-amber-600">
                        {result.market_statistics.highest_price_formatted}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-black/[0.06] flex items-center justify-between text-xs text-[#86868b]">
                  <span>PakWheels: {result.market_statistics.pakwheels_count}</span>
                  <span>OLX: {result.market_statistics.olx_count}</span>
                </div>
              </div>
            </div>

            {/* Comparable Listings Grid */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-semibold text-[#1d1d1f]">
                    Verified Comparable Listings
                  </h3>
                  <p className="text-xs text-[#86868b] mt-0.5">
                    Authentic cars currently listed on PakWheels and OLX Pakistan matching this profile.
                  </p>
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 p-1 bg-[#f5f5f7] rounded-full border border-black/[0.04]">
                  <button
                    onClick={() => setPlatformFilter('all')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      platformFilter === 'all'
                        ? 'bg-white text-[#1d1d1f] shadow-sm'
                        : 'text-[#86868b] hover:text-[#1d1d1f]'
                    }`}
                  >
                    All ({allComparables.length})
                  </button>
                  <button
                    onClick={() => setPlatformFilter('PakWheels')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      platformFilter === 'PakWheels'
                        ? 'bg-[#183883] text-white shadow-sm'
                        : 'text-[#86868b] hover:text-[#1d1d1f]'
                    }`}
                  >
                    PakWheels ({result.comparables.pakwheels?.length || 0})
                  </button>
                  <button
                    onClick={() => setPlatformFilter('OLX Pakistan')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      platformFilter === 'OLX Pakistan'
                        ? 'bg-[#ff5630] text-white shadow-sm'
                        : 'text-[#86868b] hover:text-[#1d1d1f]'
                    }`}
                  >
                    OLX ({result.comparables.olx?.length || 0})
                  </button>
                </div>
              </div>

              {/* Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {displayedComparables.map((item) => (
                  <div
                    key={item.id}
                    className="group bg-[#fbfbfd] rounded-2xl p-4 border border-black/[0.06] hover:border-black/20 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Image */}
                      <div className="relative w-full h-36 rounded-xl overflow-hidden mb-3 bg-[#e8e8ed]">
                        <img
                          src={`/api/proxy?url=${encodeURIComponent(item.image_url)}`}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=600&auto=format&fit=crop';
                          }}
                        />
                        <span
                          className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold text-white shadow-sm ${
                            item.source === 'PakWheels' ? 'bg-[#183883]' : 'bg-[#ff5630]'
                          }`}
                        >
                          {item.source}
                        </span>
                      </div>

                      <h4 className="font-semibold text-sm text-[#1d1d1f] line-clamp-1 mb-1">
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-3 text-[11px] text-[#86868b] mb-3">
                        <span>{item.year}</span>
                        <span>•</span>
                        <span>{item.mileage_formatted}</span>
                        <span>•</span>
                        <span>{item.registered_city}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between">
                      <div>
                        <span className="text-sm font-bold text-[#1d1d1f]">
                          {item.price_formatted}
                        </span>
                        <span className="text-[10px] text-[#86868b] block">
                          {item.price_in_lacs}
                        </span>
                      </div>

                      <a
                        href={item.url || item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-[#1d1d1f] text-[#1d1d1f] hover:text-white border border-black/[0.08] text-xs font-semibold shadow-sm transition-all"
                      >
                        Open Ad <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

