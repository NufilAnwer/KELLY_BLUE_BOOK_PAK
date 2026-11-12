import React from 'react';

export const Hero: React.FC = () => {
  const scrollToWizard = () => {
    document.getElementById('wizard')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative overflow-hidden pt-20 pb-28 px-6 border-b border-slate-900">
      {/* Background glow & automotive image overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1920&q=85&auto=format&fit=crop"
          alt="Luxury car showcase"
          className="w-full h-full object-cover object-center opacity-25 filter brightness-75 contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/90 to-slate-950" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-wide uppercase mb-6">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          Data-Driven Valuation • Pakistani Automotive Market
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
          The definitive fair market value for <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300">
            every used vehicle in Pakistan.
          </span>
        </h1>

        <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Powered by 10,000+ verified listings from PakWheels and OLX Pakistan.
          Featuring the pioneering <strong className="text-slate-200">15-panel body-condition audit</strong> that translates paint and putty into precise valuation.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={scrollToWizard}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2"
          >
            <span>Get Instant Valuation</span>
            <span>↓</span>
          </button>
          <a
            href="#audit-info"
            className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 font-semibold text-sm transition-all border border-slate-800"
          >
            How the 15-Panel Audit Works
          </a>
        </div>
      </div>
    </section>
  );
};

