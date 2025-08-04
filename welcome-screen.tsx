'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export function WelcomeScreen() {
  const router = useRouter();

  useEffect(() => {
    const timeout = setTimeout(() => {
      router.push('/login');
    }, 4000); 

    return () => clearTimeout(timeout);
  }, [router]);

  return (
    <div className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-black p-4">
       <Image
        src="https://firebasestudio.googleapis.com/v0/b/firebase-studio-app.appspot.com/o/project_resources%2Fp6s6h3%2Fwelcome_bg_luxury.png?alt=media&token=86603a89-2191-4d10-a294-0b8d5e8696c3"
        layout="fill"
        objectFit="cover"
        alt="Digital currencies background"
        className="z-0"
        data-ai-hint="abstract gold waves"
        unoptimized
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent z-0" />
      
      <div className="z-10 flex flex-col items-center justify-center text-center" dir="rtl">
        <div className="relative w-48 h-48 mb-6 animate-fade-in-up">
             <svg 
                className="w-full h-full animate-spin-slow opacity-50" 
                viewBox="0 0 100 100" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
            >
                <circle cx="50" cy="50" r="45" stroke="hsl(var(--accent))" strokeWidth="2" strokeOpacity="0.5" />
            </svg>
             <svg 
                className="absolute inset-0 w-full h-full p-6" 
                viewBox="0 0 100 100" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
            >
                <path 
                    d="M20 30L80 30L20 70L80 70" 
                    stroke="hsl(var(--accent))" 
                    strokeWidth="10" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    className="animate-draw-z"
                    style={{ filter: "drop-shadow(0 0 10px hsl(var(--accent)))" }}
                />
            </svg>
        </div>
        <div className="animate-fade-in-up" style={{animationDelay: '0.5s'}}>
             <h1 className="font-headline text-5xl font-bold tracking-tight text-white md:text-6xl">
                DAR Z WALLET
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
                بوابتك الآمنة لعالم المال الرقمي
            </p>
             <p className="mt-8 text-sm text-muted-foreground">
                صنع بفضل  المسؤول <span className="font-bold text-purple-400">محمد مال الله الصميدعي</span>
            </p>
        </div>
      </div>
    </div>
  );
}
