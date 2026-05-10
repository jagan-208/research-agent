import React, { useState } from 'react';

export default function LandingPage({ onAnalyze, error }) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAnalyze(inputValue);
    }
  };

  return (
    <>
      {/* Background subtle glow elements for AI context */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-container/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-secondary-container/5 rounded-full blur-[80px] pointer-events-none"></div>
      
      <div className="w-full max-w-3xl flex flex-col items-center z-10">
        {/* Hero Logo */}
        <div className="mb-lg">
          <img 
            alt="AI Equity Research Terminal Logo" 
            className="w-24 h-24 object-contain opacity-90" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDmhsV0Ahj8GGSbQxyiET1sFQOgfsDUHgldRfFkiQaVJPH-CQhtTQ7r7i69hZHZhvEU76o_a0chGp2hTAkBJzr3A3kV4soufWy6zPPJqsRF0GtcfHAyL8oM9oUJ-3jYldEsZTUe9o5ziIJ-q8KRuI_EZf3VsnB1ah65LS1sxNuDMmBvdkHUjYUOo9VZ0__bZvjVyVG7fnmyLUmgQcBmX6x9Bz3u0BsQYW4upy6_3kXF2ZooqvTMRKnPQZeJvb3KY4imtLJkV4zqDhde"
          />
        </div>
        
        {/* Prominent Search Bar */}
        <form 
          onSubmit={handleSubmit}
          className="w-full panel rounded-xl flex items-center p-container-padding gap-sm search-glow transition-all duration-300 mb-md relative overflow-hidden group"
        >
          {/* Subtle gradient border effect internally */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary-container/10 to-transparent opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity"></div>
          
          <span className="material-symbols-outlined text-primary-container ml-sm z-10 text-[24px]">search</span>
          <input 
            autoComplete="off" 
            className="w-full bg-transparent border-none text-on-surface font-body-mono text-body-mono focus:ring-0 placeholder:text-on-surface-variant/50 placeholder:font-body-main z-10 py-sm focus:outline-none" 
            placeholder="e.g., What are the latest key insights for Power Grid? Is it undervalued?" 
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button 
            type="submit"
            className="bg-primary-container/10 hover:bg-primary-container/20 text-primary-container px-md py-sm rounded-lg font-label-caps text-label-caps transition-colors border border-primary-container/20 z-10 flex items-center gap-xs disabled:opacity-50"
            disabled={!inputValue.trim()}
          >
            <span className="material-symbols-outlined text-[16px]">magic_button</span>
            ANALYZE
          </button>
        </form>

        {error && (
          <div className="text-error mt-2 mb-4 font-body-mono text-sm">
            Error: {error}
          </div>
        )}

        {/* Query Tags */}
        <div className="flex flex-wrap justify-center gap-sm mt-sm">
          <button 
            onClick={() => setInputValue("Is Reliance Industries undervalued")}
            className="px-md py-xs rounded-full border border-outline-variant bg-surface-container hover:border-primary-container/50 hover:bg-surface-container-high transition-colors font-body-mono text-data-point text-on-surface-variant hover:text-primary-container flex items-center gap-xs"
          >
            <span className="material-symbols-outlined text-[14px]">trending_up</span>
            Is Reliance Industries undervalued
          </button>
          <button 
            onClick={() => setInputValue("Nifty 50 recent news")}
            className="px-md py-xs rounded-full border border-outline-variant bg-surface-container hover:border-primary-container/50 hover:bg-surface-container-high transition-colors font-body-mono text-data-point text-on-surface-variant hover:text-primary-container flex items-center gap-xs"
          >
            <span className="material-symbols-outlined text-[14px]">newspaper</span>
            Nifty 50 recent news
          </button>
          <button 
            onClick={() => setInputValue("Peer comparison of TCS")}
            className="px-md py-xs rounded-full border border-outline-variant bg-surface-container hover:border-primary-container/50 hover:bg-surface-container-high transition-colors font-body-mono text-data-point text-on-surface-variant hover:text-primary-container flex items-center gap-xs"
          >
            <span className="material-symbols-outlined text-[14px]">compare_arrows</span>
            Peer comparison of TCS
          </button>
        </div>

      </div>
    </>
  );
}
