'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, ExternalLink, Shield, RefreshCw } from 'lucide-react';

interface ListingItem {
  id: string;
  source: string;
  title: string;
  make: string;
  model: string;
  year: number;
  price_pkr: number;
  price_formatted: string;
  price_in_lacs: string;
  mileage_km: number;
  mileage_formatted: string;
  registered_city: string;
  transmission: string;
  image_url: string;
  url: string;
}

interface ListingsApiResponse {
  total: number;
  counts: {
    all: number;
    pakwheels: number;
    olx: number;
  };
  listings: ListingItem[];
}

const CITIES = ['all', 'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar'];
const MAKES = ['all', 'Toyota', 'Honda', 'Suzuki', 'KIA', 'Hyundai', 'Nissan', 'Changan', 'MG'];

export const LiveMarketplace: React.FC = () => {
  const [source, setSource] = useState<'all' | 'pakwheels' | 'olx'>('all');
  const [city, setCity] = useState('all');
  const [make, setMake] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sort, setSort] = useState('default');
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [counts, setCounts] = useState({ all: 0, pakwheels: 0, olx: 0 });
  const [loading, setLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const limit = 12;

  const fetchListings = useCallback(
    async (isReset = false) => {
      setLoading(true);
      const currentOffset = isReset ? 0 : offset;

      const params = new URLSearchParams({
        source,
        city,
        make,
        q: searchQuery,
        sort,
        limit: limit.toString(),
        offset: currentOffset.toString(),
      });

      try {
        const res = await fetch(`/api/listings?${params.toString()}`);
        const data: ListingsApiResponse = await res.json();

        if (isReset) {
          setListings(data.listings || []);
          setOffset(data.listings?.length || 0);
        } else {
          setListings((prev) => [...prev, ...(data.listings || [])]);
          setOffset((prev) => prev + (data.listings?.length || 0));
        }

        setTotalCount(data.total || 0);
        if (data.counts) {
          setCounts(data.counts);
        }
      } catch (err) {
        console.error('Failed to fetch marketplace listings:', err);
      } finally {
        setLoading(false);
      }
    },
    [source, city, make, searchQuery, sort, offset],
  );

  useEffect(() => {
    fetchListings(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, city, make, sort]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchListings(true);
  };

  const handleLoadMore = () => {
    fetchListings(false);
  };

  return (
    <section id="live-marketplace" className="relative py-24 px-6 bg-[#fbfbfd] border-t border-black/[0.08]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#0071e3] text-xs font-semibold tracking-wider uppercase mb-3">
              <Shield size={12} />
              <span>Real-Time Market Feeds</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1d1d1f] tracking-appleHeader">
              Live Verified Classifieds
            </h2>
            <p className="text-sm text-[#6e6e73] mt-1">
              Active marketplace records parsed from PakWheels and OLX Pakistan with verified search links.
            </p>
          </div>

          <div className="text-xs font-mono text-[#86868b]">
            Showing <strong className="text-[#1d1d1f]">{listings.length}</strong> of{' '}
            <strong className="text-[#1d1d1f]">{totalCount.toLocaleString()}</strong> listings
          </div>
        </div>

        {/* Source Filter Tabs */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => setSource('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              source === 'all'
                ? 'bg-[#1d1d1f] text-white shadow-md'
                : 'bg-black/[0.04] text-[#515154] hover:bg-black/[0.08] border border-black/10'
            }`}
          >
            All Classifieds ({counts.all.toLocaleString()})
          </button>

          <button
            type="button"
            onClick={() => setSource('pakwheels')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              source === 'pakwheels'
                ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(0,113,227,0.4)]'
                : 'bg-black/[0.04] text-[#515154] hover:bg-black/[0.08] border border-black/10'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-red-500" />
            PakWheels ({counts.pakwheels.toLocaleString()})
          </button>

          <button
            type="button"
            onClick={() => setSource('olx')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              source === 'olx'
                ? 'bg-teal-600 text-white shadow-[0_0_15px_rgba(13,148,136,0.4)]'
                : 'bg-black/[0.04] text-[#515154] hover:bg-black/[0.08] border border-black/10'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            OLX Pakistan ({counts.olx.toLocaleString()})
          </button>
        </div>

        {/* Controls Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-10">
          <form onSubmit={handleSearchSubmit} className="relative sm:col-span-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search car, city..."
              className="w-full bg-white border border-neutral-300 text-[#1d1d1f] rounded-xl pl-9 pr-4 py-2.5 text-xs placeholder-neutral-400 focus:border-[#0071e3] outline-none shadow-sm"
            />
            <Search size={14} className="absolute left-3 top-3 text-neutral-400" />
          </form>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="bg-white border border-neutral-300 text-[#1d1d1f] rounded-xl px-3 py-2.5 text-xs focus:border-[#0071e3] outline-none shadow-sm"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'All Registration Cities' : c}
              </option>
            ))}
          </select>

          <select
            value={make}
            onChange={(e) => setMake(e.target.value)}
            className="bg-white border border-neutral-300 text-[#1d1d1f] rounded-xl px-3 py-2.5 text-xs focus:border-[#0071e3] outline-none shadow-sm"
          >
            {MAKES.map((m) => (
              <option key={m} value={m}>
                {m === 'all' ? 'All Vehicle Makes' : m}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-white border border-neutral-300 text-[#1d1d1f] rounded-xl px-3 py-2.5 text-xs focus:border-[#0071e3] outline-none shadow-sm"
          >
            <option value="default">Sort: Default Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="year_desc">Year: Newest First</option>
            <option value="mileage_asc">Mileage: Lowest First</option>
          </select>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {/* Empty-state: shown when scraper returns 0 listings and we're not loading */}
          {!loading && listings.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-4">
                <Search size={28} className="text-neutral-400" />
              </div>
              <p className="text-[#1d1d1f] font-semibold text-sm">No listings found</p>
              <p className="text-[#86868b] text-xs mt-1 max-w-xs">
                Try adjusting your filters or search query. Live market data is fetched in real-time
                and results depend on current marketplace availability.
              </p>
            </div>
          )}

          {/* Loading skeleton placeholders */}
          {loading && listings.length === 0 &&
            Array.from({ length: 8 }).map((_, i) => (
              <div
                key={`skeleton-${i}`}
                className="rounded-2xl bg-white border border-neutral-200/90 overflow-hidden shadow-[0_8px_25px_rgba(0,0,0,0.06)] animate-pulse"
              >
                <div className="h-40 w-full bg-neutral-100" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-neutral-100 rounded w-3/4" />
                  <div className="h-5 bg-neutral-100 rounded w-1/2" />
                  <div className="h-3 bg-neutral-100 rounded w-2/3" />
                  <div className="h-8 bg-neutral-100 rounded-xl mt-3" />
                </div>
              </div>
            ))}

          {listings.map((item) => {
            const isPW = item.source === 'PakWheels';
            const proxiedImg = item.image_url?.startsWith('http')
              ? `/api/proxy?url=${encodeURIComponent(item.image_url)}`
              : item.image_url;

            return (
              <motion.div
                key={item.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl bg-white border border-neutral-200/90 overflow-hidden flex flex-col justify-between shadow-[0_8px_25px_rgba(0,0,0,0.06)]"
              >
                {/* Thumbnail */}
                <div className="relative h-40 w-full bg-neutral-100 overflow-hidden">
                  <img
                    src={proxiedImg}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=500&auto=format&fit=crop';
                    }}
                  />

                  {/* Badge */}
                  <div className="absolute top-2.5 right-2.5">
                    {isPW ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white bg-blue-600/95 backdrop-blur-md shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        PakWheels
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white bg-teal-600/95 backdrop-blur-md shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        OLX Pakistan
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-mono text-white bg-black/70 backdrop-blur-md">
                    {item.registered_city}
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex flex-col justify-between flex-1">
                  <div>
                    <h4 className="text-xs font-bold text-[#1d1d1f] line-clamp-2 leading-snug">
                      {item.title}
                    </h4>

                    <div className="text-lg font-extrabold font-mono text-[#1d1d1f] mt-2">
                      {item.price_formatted}
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-[#86868b] mt-1">
                      <span>{item.year}</span>
                      <span>•</span>
                      <span>{item.mileage_formatted}</span>
                    </div>
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 w-full py-2 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] text-[#1d1d1f] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-black/10"
                  >
                    <span>View Listing</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Load More Button */}
        {listings.length < totalCount && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loading}
              className="px-8 py-3 rounded-full bg-black/[0.05] hover:bg-black/[0.08] text-[#1d1d1f] text-xs font-semibold flex items-center gap-2 border border-black/10 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw size={13} className="animate-spin" />
                  <span>Loading Classifieds...</span>
                </>
              ) : (
                <span>Load More Verified Ads</span>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default LiveMarketplace;
