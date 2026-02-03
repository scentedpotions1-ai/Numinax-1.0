'use client'

import { DailyLifeImpact } from '@/lib/types/constitutional'

interface DailyLifeImpactsProps {
  impacts: DailyLifeImpact[]
}

/**
 * Subsection D — "What This Affects in Daily Life"
 * 
 * Short list of domains with one line each.
 * Primes exploration without explaining it.
 */
export function DailyLifeImpacts({ impacts }: DailyLifeImpactsProps) {
  // Icon indicators for each domain
  const domainIcons: Record<string, string> = {
    energy: '⚡',
    food: '🍃',
    stress: '🌊',
    focus: '🎯',
    relationships: '🤝'
  }

  return (
    <section className="mb-12">
      <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)] mb-6">
        Where This Shows Up
      </h2>
      
      <div className="space-y-4 max-w-2xl">
        {impacts.map((impact, index) => (
          <div 
            key={index}
            className="flex items-start gap-4 py-2"
          >
            <span className="text-lg shrink-0 w-6 text-center opacity-70">
              {domainIcons[impact.domain] || '○'}
            </span>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-[var(--dashboard-text-primary)] mb-0.5">
                {impact.label}
              </h3>
              <p className="text-[var(--dashboard-text-secondary)] text-sm">
                {impact.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
