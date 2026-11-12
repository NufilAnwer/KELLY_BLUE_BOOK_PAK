import React, { useState } from 'react';

export const Navbar: React.FC = () => {
  const [darkMode, setDarkMode] = useState(true);

  const toggleMode = () => {
    setDarkMode(!darkMode);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-slate-950/70 border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-extrabold text-white text-xs shadow-md shadow-blue-500/20">
            PK
          </div>
          <span className="font-extrabold text-white text-lg tracking-tight">
            PakValuate <span className="text-blue-400 font-normal">Pro</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-400">
          <a href="#wizard" className="hover:text-white transition-colors">Valuation Engine</a>
          <a href="#audit-info" className="hover:text-white transition-colors">15-Panel Audit</a>
          <a href="#research" className="hover:text-white transition-colors">ML Benchmark</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleMode}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Toggle theme"
          >
            {darkMode ? '🌙' : '☀️'}
          </button>
          <a
            href="#wizard"
            className="hidden sm:inline-block px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-md shadow-blue-600/20"
          >
            Get Valuation
          </a>
        </div>
      </div>
    </header>
  );
};

