import { Sparkle } from "@phosphor-icons/react"
import { useEffect, useState, useRef } from "react"

interface Star {
  id: number
  baseX: number
  baseY: number
  x: number
  y: number
  size: number
  delay: number
  duration: number
}

export function StarField() {
  const [stars, setStars] = useState<Star[]>([])
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const generateStars = () => {
      const starCount = 80
      const newStars: Star[] = []
      
      for (let i = 0; i < starCount; i++) {
        const baseX = Math.random() * 100
        const baseY = Math.random() * 100
        newStars.push({
          id: i,
          baseX,
          baseY,
          x: baseX,
          y: baseY,
          size: Math.random() * 8 + 6,
          delay: Math.random() * 3,
          duration: Math.random() * 2 + 2
        })
      }
      
      setStars(newStars)
    }

    generateStars()
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return
      
      const rect = containerRef.current.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 100
      const y = ((e.clientY - rect.top) / rect.height) * 100
      
      setMousePos({ x, y })
      
      setStars((prevStars) =>
        prevStars.map((star) => {
          const dx = star.baseX - x
          const dy = star.baseY - y
          const distance = Math.sqrt(dx * dx + dy * dy)
          const maxDistance = 25
          
          if (distance < maxDistance) {
            const force = (maxDistance - distance) / maxDistance
            const offsetX = (dx / distance) * force * 8
            const offsetY = (dy / distance) * force * 8
            
            return {
              ...star,
              x: star.baseX + offsetX,
              y: star.baseY + offsetY
            }
          }
          
          return {
            ...star,
            x: star.baseX + dx * 0.02,
            y: star.baseY + dy * 0.02
          }
        })
      )
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute animate-twinkle transition-all duration-200 ease-out"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`
          }}
        >
          <Sparkle 
            size={star.size} 
            weight="fill" 
            className="text-[#C4B5FD]/30" 
          />
        </div>
      ))}
      
      <div className="absolute top-[20%] right-[15%] animate-pulse-glow">
        <div className="relative">
          <div className="absolute inset-0 bg-[#22d3ee]/20 rounded-full blur-xl" />
          <Sparkle size={24} weight="fill" className="relative text-[#22d3ee]/40" />
        </div>
      </div>
      
      <div className="absolute top-[60%] left-[25%] animate-pulse-glow" style={{ animationDelay: '1s' }}>
        <div className="relative">
          <div className="absolute inset-0 bg-[#9F7AEA]/20 rounded-full blur-xl" />
          <Sparkle size={20} weight="fill" className="relative text-[#9F7AEA]/40" />
        </div>
      </div>
      
      <div className="absolute top-[40%] right-[35%] animate-pulse-glow" style={{ animationDelay: '0.5s' }}>
        <div className="relative">
          <div className="absolute inset-0 bg-[#FCD34D]/15 rounded-full blur-lg" />
          <Sparkle size={18} weight="fill" className="relative text-[#FCD34D]/35" />
        </div>
      </div>
    </div>
  )
}
