'use client';

import { useState, useEffect } from 'react';

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    // Set initial state
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
        handleOffline();
    }

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline) {
    return null;
  }

  return (
    <div 
        className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm"
        dir="rtl"
    >
        <div className="relative w-32 h-32">
            <svg 
                className="w-full h-full animate-spin-slow" 
                viewBox="0 0 100 100" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
            >
                <circle cx="50" cy="50" r="45" stroke="hsl(var(--primary))" strokeWidth="5" strokeOpacity="0.3" />
                <path d="M5 50A45 45 0 0 1 95 50" stroke="hsl(var(--primary))" strokeWidth="5" strokeLinecap="round" />
            </svg>
            <svg 
                className="absolute inset-0 w-full h-full p-6" 
                viewBox="0 0 100 100" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
            >
                <path 
                    d="M20 30L80 30L20 70L80 70" 
                    stroke="hsl(var(--primary-foreground))" 
                    strokeWidth="12" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    className="animate-draw-z"
                />
            </svg>
        </div>
        <p className="mt-4 text-lg font-semibold text-primary-foreground animate-pulse">
            جار التحميل...
        </p>
         <p className="text-sm text-muted-foreground">
            فُقد الاتصال بالإنترنت. جاري إعادة المحاولة...
        </p>
    </div>
  );
}
