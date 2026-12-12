import React from 'react';

interface SiteLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export default function SiteLogo({ className = '', size = 'md', showText = true }: SiteLogoProps) {
  // Dimensions based on size prop
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-16 w-16' : 'h-11 w-11';
  
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* 3D-effect Stylized 1A Monogram Icon */}
      <div className={`relative ${iconSize} flex-shrink-0 transform hover:scale-105 transition duration-300`}>
        <svg 
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_4px_6px_rgba(168,85,247,0.15)] dark:drop-shadow-[0_4px_10px_rgba(99,102,241,0.25)]"
        >
          {/* Gradients definition */}
          <defs>
            {/* Main vibrant purple to blue gradient matching the image */}
            <linearGradient id="logo-vibrant-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a855f7" /> {/* Vibrant Purple */}
              <stop offset="40%" stopColor="#6366f1" /> {/* Royal Indigo */}
              <stop offset="75%" stopColor="#3b82f6" /> {/* Classic Blue */}
              <stop offset="100%" stopColor="#0ea5e9" /> {/* Electric Cyan */}
            </linearGradient>

            {/* Inner shadows & metallic shines */}
            <linearGradient id="metallic-shine" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#6366f1" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
            </linearGradient>

            {/* Orbit ring gradient */}
            <linearGradient id="orbit-grad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#9333ea" />
              <stop offset="50%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>

          {/* BACK ORBIT RING (behind monogram to create depth) */}
          <path 
            d="M 15,62 C 10,48 20,30 45,24 C 65,19 82,25 87,36" 
            stroke="url(#orbit-grad)" 
            strokeWidth="4" 
            strokeLinecap="round" 
            opacity="0.3"
          />

          {/* THE "1" DIGIT (Leaning back-left, behind the A slightly) */}
          <g>
            {/* Main 1 shape */}
            <path 
              d="M 38,18 L 48,18 L 33,65 L 24,65 Z" 
              fill="url(#logo-vibrant-grad)" 
            />
            {/* 1's top beak/serif */}
            <path 
              d="M 38,18 L 28,26 L 31,31 L 38,18 Z" 
              fill="url(#logo-vibrant-grad)" 
            />
          </g>

          {/* THE "A" ALPHABET with lightning bolt cutout */}
          <g>
            {/* Outer A shape */}
            <path 
              d="M 53,20 L 76,71 L 62,71 L 57,60 L 43,60 L 40,65 L 45,60 L 53,20 Z" 
              fill="url(#logo-vibrant-grad)" 
            />
            
            {/* Lightning Bolt Cutout in A */}
            <path 
              d="M 51,30 L 43,47 L 50,47 L 46,58 L 56,42 L 49,42 Z" 
              fill="#ffffff" 
              className="fill-white dark:fill-slate-950"
            />
          </g>

          {/* FRONT ORBIT RING (Wrapping around front to create gorgeous 3D overlap) */}
          <path 
            d="M 88,38 C 93,52 82,72 55,79 C 30,85 14,75 12,60" 
            stroke="url(#orbit-grad)" 
            strokeWidth="5" 
            strokeLinecap="round" 
            className="drop-shadow-[0_2px_4px_rgba(99,102,241,0.4)]"
          />

          {/* Little arrow head on the orbit ring to match the prompt's arrow style */}
          <path 
            d="M 12,60 L 16,52 L 8,56 Z" 
            fill="url(#orbit-grad)" 
          />
        </svg>
      </div>

      {/* Persian Text Logo Section */}
      {showText && (
        <div className="hidden sm:flex flex-col text-right">
          <div className="flex items-center gap-1 font-sans">
            {/* "اکانت" in premium metallic grey/white */}
            <span className="text-md md:text-lg font-black tracking-tight text-slate-800 dark:text-slate-100">
              اکانت
            </span>
            {/* "ایران" with the signature purple-to-blue gradient matching the logo exactly */}
            <span className="text-md md:text-lg font-black tracking-tight bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
              ایران
            </span>
          </div>

          {/* Tiny premium subtext with thin lines */}
          <div className="flex items-center justify-center gap-1 mt-0.5">
            <span className="h-[1px] w-4 bg-slate-200 dark:bg-slate-800" />
            <p className="text-[8px] md:text-[9px] text-slate-500 dark:text-slate-400 font-bold tracking-tight">
              خرید و فروش و واسطه‌گری اکانت‌های بازی
            </p>
            <span className="h-[1px] w-4 bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      )}
    </div>
  );
}
