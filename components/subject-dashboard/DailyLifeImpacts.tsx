'use client'

import { DailyLifeImpact } from '@/lib/types/constitutional'
import { Zap, Leaf, Waves, Target, Users, Compass } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface DailyLifeImpactsProps {
  impacts: DailyLifeImpact[]
}

const domainConfig: Record<string, { icon: LucideIcon; color: string; bgColor: string }> = {
  energy: { icon: Zap, color: 'text-amber-400', bgColor: 'bg-amber-500/10' },
  food: { icon: Leaf, color: 'text-green-400', bgColor: 'bg-green-500/10' },
  stress: { icon: Waves, color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
  focus: { icon: Target, color: 'text-cyan-400', bgColor: 'bg-cyan-500/10' },
  relationships: { icon: Users, color: 'text-pink-400', bgColor: 'bg-pink-500/10' },
}

/**
 * Subsection D — "What This Affects in Daily Life"
 * 
 * Short list of domains with one line each.
 * Primes exploration without explaining it.
 */
export function DailyLifeImpacts({ impacts }: DailyLifeImpactsProps) {
  return (
    <section className="mb-14">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-amber-500/10">
          <Compass className="w-5 h-5 text-amber-400" />
        </div>
        <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)]">
          Where This Shows Up
        </h2>
      </div>
      
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl">
        {impacts.map((impact, index) => {
          const config = domainConfig[impact.domain] || { icon: Compass, color: 'text-[var(--dashboard-accent)]', bgColor: 'bg-[var(--dashboard-accent)]/10' }
          const Icon = config.icon

          return (
            <div 
              key={index}
              className="group p-5 rounded-xl border border-[var(--dashboard-card-border)]/50 bg-[var(--dashboard-card)]/60 backdrop-blur-sm hover:bg-[var(--dashboard-card-hover)] hover:border-[var(--dashboard-card-border)] transition-all duration-300"
            >
              <div className={`inline-flex p-2.5 rounded-xl ${config.bgColor} mb-3`}>
                <Icon className={`w-5 h-5 ${config.color}`} />
              </div>
              <h3 className="text-sm font-semibold text-[var(--dashboard-text-primary)] mb-1.5">
                {impact.label}
              </h3>
              <p className="text-[var(--dashboard-text-secondary)] text-sm leading-relaxed">
                {impact.description}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
