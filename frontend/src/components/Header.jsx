import React from 'react';

export default function Header({ onLogoClick, onLogout }) {
  return (
    <header className="bg-surface dark:bg-surface border-b border-outline-variant dark:border-outline-variant flex justify-between items-center w-full px-md h-16 z-50 fixed top-0 left-0 right-0">
      <div 
        className="flex items-center gap-md cursor-pointer group"
        onClick={onLogoClick}
      >
        <img 
          alt="Logo" 
          className="w-8 h-8 rounded-DEFAULT group-hover:opacity-80 transition-opacity" 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDmhsV0Ahj8GGSbQxyiET1sFQOgfsDUHgldRfFkiQaVJPH-CQhtTQ7r7i69hZHZhvEU76o_a0chGp2hTAkBJzr3A3kV4soufWy6zPPJqsRF0GtcfHAyL8oM9oUJ-3jYldEsZTUe9o5ziIJ-q8KRuI_EZf3VsnB1ah65LS1sxNuDMmBvdkHUjYUOo9VZ0__bZvjVyVG7fnmyLUmgQcBmX6x9Bz3u0BsQYW4upy6_3kXF2ZooqvTMRKnPQZeJvb3KY4imtLJkV4zqDhde"
        />
        <span className="font-display-ticker text-display-ticker text-primary dark:text-primary tracking-tighter group-hover:text-primary-fixed transition-colors hidden sm:inline">
          AI Equity Research Terminal
        </span>
      </div>
      
      <div className="flex items-center gap-sm">
        <button 
          onClick={onLogoClick}
          className="flex items-center gap-xs px-md py-sm rounded-full hover:bg-surface-container-high transition-colors text-on-surface-variant border border-transparent hover:border-outline-variant group"
        >
          <span className="material-symbols-outlined text-[18px] group-hover:text-primary transition-colors">home</span>
          <span className="font-label-caps text-label-caps group-hover:text-primary transition-colors hidden sm:inline">Home</span>
        </button>
        
        <button 
          onClick={onLogout}
          className="flex items-center gap-xs px-md py-sm rounded-full hover:bg-error-container/20 transition-colors text-on-surface-variant border border-transparent hover:border-error/30 group"
        >
          <span className="material-symbols-outlined text-[18px] group-hover:text-error transition-colors">logout</span>
          <span className="font-label-caps text-label-caps group-hover:text-error transition-colors hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
