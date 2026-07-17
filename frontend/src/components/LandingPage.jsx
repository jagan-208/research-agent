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
      {/* Background: Data-Grid effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-container/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-secondary-container/10 rounded-full blur-[80px] pointer-events-none"></div>
      </div>

      <div className="w-full max-w-4xl flex flex-col items-center z-10 px-lg">
        {/* Hero Section */}
        <div className="mb-xl text-center flex flex-col items-center">
          <div className="relative mb-6 group">
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <img
              alt="AI Equity Research Terminal Logo"
              className="w-24 h-24 object-contain relative z-10 transform group-hover:scale-110 transition-transform duration-300"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDmhsV0Ahj8GGSbQxyiET1sFQOgfsDUHgldRfFkiQaVJPH-CQhtTQ7r7i69hZHZhvEU76o_a0chGp2hTAkBJzr3A3kV4soufWy6zPPJqsRF0GtcfHAyL8oM9oUJ-3jYldEsZTUe9o5ziIJ-q8KRuI_EZf3VsnB1ah65LS1sxNuDMmBvdkHUjYUOo9VZ0__bZvjVyVG7fnmyLUmgQcBmX6x9Bz3u0BsQYW4upy6_3kXF2ZooqvTMRKnPQZeJvb3KY4imtLJkV4zqDhde"
            />
          </div>
          <h1 className="font-display-ticker text-4xl md:text-6xl text-on-surface tracking-tighter mb-4">
            Intelligence <span className="text-primary">Amplified.</span>
          </h1>
          <p className="font-body-main text-on-surface-variant text-center max-w-2xl text-lg leading-relaxed mb-8">
            Deep-dive into equity research with our agentic pipeline. Real-time data,
            automated scraping, and professional financial synthesis in seconds.
          </p>
        </div>

        {/* Prominent Search Bar */}
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-3xl panel rounded-2xl flex items-center p-container-padding gap-sm search-glow transition-all duration-300 mb-md relative overflow-hidden group border border-outline-variant/50 hover:border-primary/30 shadow-2xl"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary-container/5 to-transparent opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity"></div>

          <span className="material-symbols-outlined text-primary ml-sm z-10 text-[24px]">search</span>
          <input
            autoComplete="off"
            className="w-full bg-transparent border-none text-on-surface font-body-mono text-lg focus:ring-0 placeholder:text-on-surface-variant/40 placeholder:font-body-main z-10 py-sm focus:outline-none"
            placeholder="e.g., Is Power Grid undervalued? Analyze recent news..."
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button
            type="submit"
            className="bg-primary-container/10 hover:bg-primary-container/20 text-primary-container px-md py-sm rounded-xl font-label-caps text-label-caps transition-all border border-primary-container/20 z-10 flex items-center gap-xs disabled:opacity-50 active:scale-95"
            disabled={!inputValue.trim()}
          >
            <span className="material-symbols-outlined text-[18px]">magic_button</span>
            ANALYZE
          </button>
        </form>

        {error && (
          <div className="text-error mt-4 mb-4 font-body-mono text-sm bg-error-container/10 px-4 py-2 rounded-lg border border-error/20">
            Error: {error}
          </div>
        )}

        {/* Query Tags */}
        <div className="flex flex-wrap justify-center gap-sm mt-lg">
          {[
            { label: "Is Reliance Industries undervalued", icon: "trending_up" },
            { label: "Nifty 50 recent news", icon: "newspaper" },
            { label: "Peer comparison of TCS", icon: "compare_arrows" },
            { label: "HDFC Bank risk analysis", icon: "security" },
          ].map((tag, i) => (
            <button
              key={i}
              onClick={() => setInputValue(tag.label)}
              className="px-md py-xs rounded-full border border-outline-variant bg-surface-container hover:border-primary/50 hover:bg-surface-container-high transition-all font-body-mono text-data-point text-on-surface-variant hover:text-primary flex items-center gap-xs group active:scale-95"
            >
              <span className="material-symbols-outlined text-[14px] group-hover:text-primary transition-colors">{tag.icon}</span>
              {tag.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
