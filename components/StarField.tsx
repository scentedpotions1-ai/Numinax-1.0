"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";

interface Star {
  id: number;
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  velocityX: number;
  velocityY: number;
  element: HTMLDivElement | null;
}

export function StarField() {
  const containerRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<Star[]>([]);
  const mousePos = useRef({ x: 50, y: 50 });
  const animationFrameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const starCount = 130;
    const container = containerRef.current;
    if (!container) return;

    // Generate stars
    for (let i = 0; i < starCount; i++) {
      const baseX = Math.random() * 100;
      const baseY = Math.random() * 100;
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 0.015 + 0.005;

      const starDiv = document.createElement('div');
      starDiv.className = 'absolute animate-twinkle';
      starDiv.style.animationDelay = `${Math.random() * 3}s`;
      starDiv.style.animationDuration = `${Math.random() * 2 + 2}s`;
      
      const size = Math.random() * 10 + 8;
      starDiv.style.width = `${size}px`;
      starDiv.style.height = `${size}px`;
      starDiv.style.opacity = `${Math.random() * 0.35 + 0.15}`;

      const starImg = document.createElement('img');
      starImg.src = '/LOGO.png';
      starImg.alt = '';
      starImg.decoding = 'async';
      starImg.style.width = '100%';
      starImg.style.height = '100%';
      starImg.style.objectFit = 'contain';
      starImg.style.filter = 'saturate(0.8)';
      starDiv.appendChild(starImg);
      
      container.appendChild(starDiv);

      starsRef.current.push({
        id: i,
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        size,
        delay: Math.random() * 3,
        duration: Math.random() * 2 + 2,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        element: starDiv
      });
    }

    // Animation loop using requestAnimationFrame
    const animate = () => {
      starsRef.current.forEach((star) => {
        if (!star.element) return;

        // Update base position with autonomous movement
        star.baseX += star.velocityX;
        star.baseY += star.velocityY;

        // Bounce off edges
        if (star.baseX <= 0 || star.baseX >= 100) {
          star.velocityX *= -1;
          star.baseX = Math.max(0, Math.min(100, star.baseX));
        }
        if (star.baseY <= 0 || star.baseY >= 100) {
          star.velocityY *= -1;
          star.baseY = Math.max(0, Math.min(100, star.baseY));
        }

        // Apply mouse interaction
        const dx = star.baseX - mousePos.current.x;
        const dy = star.baseY - mousePos.current.y;
        const distance = Math.hypot(dx, dy);
        const maxDistance = 25;

        let finalX = star.baseX;
        let finalY = star.baseY;

        if (distance < maxDistance) {
          const force = (maxDistance - distance) / maxDistance;
          const offsetX = (dx / distance) * force * 8;
          const offsetY = (dy / distance) * force * 8;
          finalX += offsetX;
          finalY += offsetY;
        } else {
          finalX += dx * 0.02;
          finalY += dy * 0.02;
        }

        // Update DOM element directly
        star.element.style.left = `${finalX}%`;
        star.element.style.top = `${finalY}%`;
        star.element.style.transition = 'none';
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Mouse move handler
    const handleMouseMove = (e: MouseEvent) => {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      mousePos.current = {
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100
      };
    };

    globalThis.addEventListener('mousemove', handleMouseMove);

    return () => {
      globalThis.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      // Clean up star elements
      starsRef.current.forEach(star => {
        if (star.element?.parentNode) {
          star.element.remove();
        }
      });
      starsRef.current = [];
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none">
      
      <div className="absolute top-[20%] right-[15%] animate-pulse-glow">
        <div className="relative">
          <div className="absolute inset-0 bg-[#22d3ee]/20 rounded-full blur-xl" />
          <Sparkles size={24} className="relative text-[#22d3ee]/40" />
        </div>
      </div>
      
      <div className="absolute top-[60%] left-[25%] animate-pulse-glow" style={{ animationDelay: '1s' }}>
        <div className="relative">
          <div className="absolute inset-0 bg-[#9F7AEA]/20 rounded-full blur-xl" />
          <Sparkles size={20} className="relative text-[#9F7AEA]/40" />
        </div>
      </div>
      
      <div className="absolute top-[40%] right-[35%] animate-pulse-glow" style={{ animationDelay: '0.5s' }}>
        <div className="relative">
          <div className="absolute inset-0 bg-[#FCD34D]/15 rounded-full blur-lg" />
          <Sparkles size={18} className="relative text-[#FCD34D]/35" />
        </div>
      </div>
    </div>
  );
}
