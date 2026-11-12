import React from 'react';
import { SimilarListing } from '../lib/api';

interface SimilarListingsCarouselProps {
  listings: SimilarListing[];
  loading?: boolean;
}

export const SimilarListingsCarousel: React.FC<SimilarListingsCarouselProps> = ({ listings, loading }) => {
  if (loading) {
    return (
      <div className="w-full flex items-center justify-center p-8 bg-slate-900/30 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span>Fetching live market context from PakWheels & OLX...</span>
        </div>
      </div>
    );
  }

  if (!listings || listings.length === 0) {
    return null;
  }

  return (
    <div className="w-full mt-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">Live Market Context</h3>
          <p className="text-xs text-slate-400">Real-time active listings of similar make, model, and year</p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 bg-slate-800 text-slate-300 rounded-full border border-slate-700">
          {listings.length} Listings Found
        </span>
      </div>

      {/* Horizontally Scrollable Carousel */}
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {listings.map((item, idx) => {
          const isPW = item.source === 'PakWheels';
          return (
            <div
              key={idx}
              className="flex-shrink-0 w-72 rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800 overflow-hidden shadow-lg transition-transform duration-200 hover:-translate-y-1 hover:border-slate-700"
            >
              {/* Image & Source Badge */}
              <div className="relative h-44 w-full bg-slate-950">
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80';
                  }}
                />
                <div className="absolute top-3 left-3">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-md shadow-md ${
                      isPW
                        ? 'bg-blue-600 text-white'
                        : 'bg-amber-600 text-white'
                    }`}
                  >
                    {item.source}
                  </span>
                </div>
                <div className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-md px-2 py-0.5 rounded text-[11px] font-mono text-slate-200">
                  {item.city}
                </div>
              </div>

              {/* Details Content */}
              <div className="p-4 flex flex-col justify-between h-40">
                <div>
                  <h4 className="text-sm font-semibold text-white line-clamp-1">{item.title}</h4>
                  <div className="text-lg font-mono font-bold text-blue-400 mt-1">
                    {item.price_formatted}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
                    <span>{item.year}</span>
                    <span>•</span>
                    <span>{item.mileage_km.toLocaleString()} km</span>
                    <span>•</span>
                    <span>{item.transmission}</span>
                  </div>
                </div>

                <a
                  href={item.listing_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 block w-full text-center py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors border border-slate-700/60"
                >
                  View Listing ↗
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

