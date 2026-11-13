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

  // Re-fetch on filter changes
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
    <section id="live-marketplace" className="relative py-24 px-6 bg-black border-t border-white/10">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold tracking-wider uppercase mb-3">
              <Shield size={12} />
              <span>Real-Time Market Feeds</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-appleHeader">
              Live Verified Classifieds
            </h2>
            <p className="text-sm text-neutral-400 mt-1">
              Active marketplace records parsed from PakWheels and OLX Pakistan with verified search links.
            </p>
          </div>

          <div className="text-xs font-mono text-neutral-400">
            Showing <strong className="text-white">{listings.length}</strong> of{' '}
            <strong className="text-white">{totalCount.toLocaleString()}</strong> listings
          </div>
        </div>

        {/* Source Filter Tabs */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => setSource('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              source === 'all'
                ? 'bg-white text-black shadow-lg'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10 border border-white/10'
            }`}
          >
            All Classifieds ({counts.all.toLocaleString()})
          </button>

          <button
            type="button"
            onClick={() => setSource('pakwheels')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              source === 'pakwheels'
                ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(0,113,227,0.5)]'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10 border border-white/10'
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
                ? 'bg-teal-600 text-white shadow-[0_0_20px_rgba(13,148,136,0.5)]'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10 border border-white/10'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            OLX Pakistan ({counts.olx.toLocaleString()})
          </button>
        </div>

        {/* Controls Bar: Search, City, Make, Sort */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-10">
          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="relative sm:col-span-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search car, city..."
              className="w-full bg-neutral-900/90 border border-white/15 text-white rounded-xl pl-9 pr-4 py-2.5 text-xs placeholder-neutral-500 focus:border-blue-500 outline-none"
            />
            <Search size={14} className="absolute left-3 top-3 text-neutral-500" />
          </form>

          {/* City Filter */}
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="bg-neutral-900/90 border border-white/15 text-white rounded-xl px-3 py-2.5 text-xs focus:border-blue-500 outline-none"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'All Registration Cities' : c}
              </option>
            ))}
          </select>

          {/* Make Filter */}
          <select
            value={make}
            onChange={(e) => setMake(e.target.value)}
            className="bg-neutral-900/90 border border-white/15 text-white rounded-xl px-3 py-2.5 text-xs focus:border-blue-500 outline-none"
          >
            {MAKES.map((m) => (
              <option key={m} value={m}>
                {m === 'all' ? 'All Vehicle Makes' : m}
              </option>
            ))}
          </select>

          {/* Sort Selector */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-neutral-900/90 border border-white/15 text-white rounded-xl px-3 py-2.5 text-xs focus:border-blue-500 outline-none"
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
                className="rounded-2xl bg-neutral-900/80 backdrop-blur-2xl border border-white/10 overflow-hidden flex flex-col justify-between shadow-lg"
              >
                {/* Thumbnail */}
                <div className="relative h-40 w-full bg-neutral-950 overflow-hidden">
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
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white bg-blue-600/90 backdrop-blur-md border border-blue-400/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        PakWheels
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white bg-teal-600/90 backdrop-blur-md border border-teal-400/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        OLX Pakistan
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-mono text-neutral-300 bg-black/70 backdrop-blur-md">
                    {item.registered_city}
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex flex-col justify-between flex-1">
                  <div>
                    <h4 className="text-xs font-bold text-white line-clamp-2 leading-snug">
                      {item.title}
                    </h4>

                    <div className="text-lg font-extrabold font-mono text-white mt-2">
                      {item.price_formatted}
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-neutral-400 mt-1">
                      <span>{item.year}</span>
                      <span>•</span>
                      <span>{item.mileage_formatted}</span>
                    </div>
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-white/10"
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
              className="px-8 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-2 border border-white/15 transition-all disabled:opacity-50"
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

