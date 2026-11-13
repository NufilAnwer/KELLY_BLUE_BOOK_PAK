'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useValuationStore } from '../lib/store';
import { ExternalLink, Navigation } from 'lucide-react';

export const SimilarListings: React.FC = () => {
  const { similarListings, isLoadingSimilar } = useValuationStore();
  const carouselRef = useRef<HTMLDivElement>(null);

  if (isLoadingSimilar) {
    return (
      <div className="w-full p-8 rounded-3xl bg-neutral-900/40 backdrop-blur-2xl border border-white/10 flex items-center justify-center gap-3 text-neutral-400 text-sm">
        <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <span>Syncing live marketplace inventory from PakWheels & OLX...</span>
      </div>
    );
  }

  if (!similarListings || similarListings.length === 0) {
    return null;
  }

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex justify-between items-end px-2">
        <div>
          <span className="text-[10px] font-bold tracking-[0.2em] text-blue-400 uppercase">
            Market Pulse
          </span>
          <h3 className="text-2xl font-bold text-white tracking-appleHeader">
            Live Comparable Listings
          </h3>
          <p className="text-xs text-neutral-400">
            Current active advertisements for market verification
          </p>
        </div>
        <span className="text-xs font-mono px-3 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300">
          {similarListings.length} Active Market Listings
        </span>
      </div>

      {/* Horizontal Momentum-Scrolling Carousel */}
      <motion.div
        ref={carouselRef}
        className="cursor-grab active:cursor-grabbing overflow-hidden"
      >
        <motion.div
          drag="x"
          dragConstraints={{ right: 0, left: -((similarListings.length - 1) * 310) }}
          whileTap={{ cursor: 'grabbing' }}
          className="flex gap-5 py-2"
        >
          {similarListings.map((listing) => {
            const isPW = listing.source === 'PakWheels';
            const imageUrl = listing.image_url && listing.image_url.startsWith('http')
              ? `/api/proxy?url=${encodeURIComponent(listing.image_url)}`
              : listing.image_url || '/placeholder-car.jpg';

            return (
              <motion.div
                key={listing.id}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="flex-shrink-0 w-[300px] rounded-3xl bg-neutral-900/70 backdrop-blur-2xl border border-white/10 overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.5)] flex flex-col justify-between"
              >
                {/* Thumbnail Image Container */}
                <div className="relative h-44 w-full bg-neutral-950 overflow-hidden">
                  <img
                    src={imageUrl}
                    alt={listing.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=600&auto=format&fit=crop';
                    }}
                  />

                  {/* High-Contrast Source Badge Pill */}
                  <div className="absolute top-3.5 right-3.5 z-10">
                    {isPW ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white bg-blue-600/90 backdrop-blur-md border border-blue-400/30 shadow-lg">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        PakWheels
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white bg-teal-600/90 backdrop-blur-md border border-teal-400/30 shadow-lg">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        OLX Pakistan
                      </span>
                    )}
                  </div>

                  {/* City Badge */}
                  <div className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-md text-[10px] font-mono text-neutral-300 bg-black/60 backdrop-blur-md border border-white/10">
                    {listing.city}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex flex-col justify-between flex-1">
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-tight line-clamp-1">
                      {listing.title}
                    </h4>

                    <div className="text-xl font-extrabold font-mono text-white mt-1.5">
                      {listing.price_formatted}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-neutral-400 mt-2 font-medium">
                      <span>{listing.year}</span>
                      <span>•</span>
                      <span>{listing.mileage.toLocaleString()} km</span>
                    </div>
                  </div>

                  <a
                    href={listing.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold tracking-wide border border-white/10 transition-colors"
                  >
                    <span>Inspect Listing</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>
    </div>
  );
};

