"use client";

import { useEffect, useState, useRef } from 'react';

export function AnimatedBackground() {
  const [backgrounds, setBackgrounds] = useState<string[]>([]);
  const [currentBg, setCurrentBg] = useState(0);
  const [nextBg, setNextBg] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [showBackground, setShowBackground] = useState(false);
  const loadedImagesRef = useRef<Set<string>>(new Set());

  // Preload first image immediately, then rest in background
  const preloadImages = (imageUrls: string[], startIndex: number) => {
    // Start showing background immediately, will fade in as image loads
    setImagesLoaded(true);
    
    // Load first image
    const firstImg = new Image();
    firstImg.onload = () => {
      loadedImagesRef.current.add(imageUrls[startIndex]);
      // Trigger fade-in after a tiny delay
      requestAnimationFrame(() => {
        setShowBackground(true);
      });
    };
    firstImg.onerror = () => {
      requestAnimationFrame(() => {
        setShowBackground(true);
      });
    };
    firstImg.src = imageUrls[startIndex];

    // Preload remaining images in background
    imageUrls.forEach((url, index) => {
      if (index === startIndex) return; // Skip first image, already loaded
      
      const img = new Image();
      img.onload = () => {
        loadedImagesRef.current.add(url);
      };
      img.src = url;
    });
  };

  useEffect(() => {
    // Fetch all images from /bgs folder dynamically
    fetch('/api/backgrounds')
      .then(res => res.json())
      .then(data => {
        if (data.backgrounds && data.backgrounds.length > 0) {
          const bgs = data.backgrounds;
          // Randomize the starting image
          const randomStart = Math.floor(Math.random() * bgs.length);
          setBackgrounds(bgs);
          setCurrentBg(randomStart);
          setNextBg((randomStart + 1) % bgs.length);
          setIsInitialized(true);
          // Preload first image immediately, rest in background
          preloadImages(bgs, randomStart);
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
        const randomStart = Math.floor(Math.random() * defaultBgs.length);
        setBackgrounds(defaultBgs);
        setCurrentBg(randomStart);
        setNextBg((randomStart + 1) % defaultBgs.length);
        setIsInitialized(true);
        preloadImages(defaultBgs, randomStart);
      });
  }, []);

  useEffect(() => {
    if (!isInitialized || backgrounds.length === 0 || !imagesLoaded) return;

    const handleTransition = () => {
      setCurrentBg((prev) => (prev + 1) % backgrounds.length);
      setNextBg((prev) => (prev + 1) % backgrounds.length);
      setIsTransitioning(false);
    };

    const interval = setInterval(() => {
      // Preload next image before transitioning
      const upcomingIndex = (nextBg + 1) % backgrounds.length;
      if (!loadedImagesRef.current.has(backgrounds[upcomingIndex])) {
        const img = new Image();
        img.src = backgrounds[upcomingIndex];
      }

      setIsTransitioning(true);
      
      setTimeout(handleTransition, 4000); // Duration of fade transition (4 seconds)
    }, 30000); // Change background every 30 seconds

    return () => clearInterval(interval);
  }, [backgrounds.length, isInitialized, imagesLoaded, nextBg]);

  if (!isInitialized || backgrounds.length === 0 || !imagesLoaded) {
    return (
      <div className="fixed inset-0 z-0 bg-[#0B0E1A]" />
    );
  }

  return (
    <>
      {/* Current background with zoom animation */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat ease-in-out animate-slow-zoom"
        style={{
          backgroundImage: `url(${backgrounds[currentBg]})`,
          filter: 'brightness(0.65) contrast(1.4)',
          opacity: showBackground && !isTransitioning ? 0.5 : 0,
          transition: 'opacity 3500ms ease-in-out',
          willChange: 'opacity',
          transform: 'translateZ(0)',
        }}
      />
      
      {/* Next background for smooth transition */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat ease-in-out animate-slow-zoom"
        style={{
          backgroundImage: `url(${backgrounds[nextBg]})`,
          filter: 'brightness(0.65) contrast(1.4)',
          opacity: showBackground && isTransitioning ? 0.5 : 0,
          transition: 'opacity 4000ms ease-in-out',
          willChange: 'opacity',
          transform: 'translateZ(0)',
        }}
      />
    </>
  );
}
