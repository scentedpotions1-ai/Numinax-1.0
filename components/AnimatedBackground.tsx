"use client";

import { useEffect, useState } from 'react';

export function AnimatedBackground() {
  const [backgrounds, setBackgrounds] = useState<string[]>([]);
  const [currentBg, setCurrentBg] = useState(0);
  const [nextBg, setNextBg] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Fetch all images from /bgs folder dynamically
    fetch('/api/backgrounds')
      .then(res => res.json())
      .then(data => {
        if (data.backgrounds && data.backgrounds.length > 0) {
          const bgs = data.backgrounds;
          setBackgrounds(bgs);
          // Randomize the starting image
          const randomStart = Math.floor(Math.random() * bgs.length);
          setCurrentBg(randomStart);
          setNextBg((randomStart + 1) % bgs.length);
          setIsInitialized(true);
        }
      })
      .catch(err => {
        console.error('Failed to load backgrounds:', err);
        // Fallback to default backgrounds
        const defaultBgs = [
          '/bgs/bg2.jpg',
          '/bgs/bg3.jpg',
          '/bgs/galaxy.jpg',
          '/bgs/planet.jpg',
        ];
        setBackgrounds(defaultBgs);
        const randomStart = Math.floor(Math.random() * defaultBgs.length);
        setCurrentBg(randomStart);
        setNextBg((randomStart + 1) % defaultBgs.length);
        setIsInitialized(true);
      });
  }, []);

  useEffect(() => {
    if (!isInitialized || backgrounds.length === 0) return;

    const interval = setInterval(() => {
      setIsTransitioning(true);
      
      setTimeout(() => {
        setCurrentBg((prev) => (prev + 1) % backgrounds.length);
        setNextBg((prev) => (prev + 1) % backgrounds.length);
        setIsTransitioning(false);
      }, 3000); // Duration of fade transition (3 seconds)
    }, 30000); // Change background every 30 seconds

    return () => clearInterval(interval);
  }, [backgrounds.length, isInitialized]);

  if (!isInitialized || backgrounds.length === 0) return null;

  return (
    <>
      {/* Current background with zoom animation */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-50 transition-all duration-[3000ms] animate-slow-zoom"
        style={{
          backgroundImage: `url(${backgrounds[currentBg]})`,
          filter: 'brightness(0.65) contrast(1.4)',
          opacity: isTransitioning ? 0 : 0.5,
        }}
      />
      
      {/* Next background for smooth transition */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat transition-all duration-[3000ms] animate-slow-zoom"
        style={{
          backgroundImage: `url(${backgrounds[nextBg]})`,
          filter: 'brightness(0.65) contrast(1.4)',
          opacity: isTransitioning ? 0.5 : 0,
        }}
      />
    </>
  );
}
