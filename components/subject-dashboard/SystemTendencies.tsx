'use client'

import { SystemTendency } from '@/lib/types/constitutional'
import { Activity } from 'lucide-react'

interface SystemTendenciesProps {
  tendencies: SystemTendency
}

/**
 * Subsection B — "How Your System Tends to Work"
 * 
 * A short list of observations, not traits.
 * Gives users immediate self-recognition.
 * No advice yet.
 */
export function SystemTendencies({ tendencies }: SystemTendenciesProps) {
  const observations = [
    {
      prefix: 'You process stress',
      value: tendencies.stressProcessing
    },
    {
      prefix: 'Food tends to affect your',
      value: tendencies.foodResponse
    },
    {
      prefix: 'You recover best through',
      value: tendencies.recoveryMethod
    },
    {
      prefix: 'Overdoing',
      value: tendencies.overdoingConsequence
    },
    {
      prefix: 'Balance returns when',
      value: tendencies.balanceSupport
    }
  ]

  return (
    <section className="mb-14">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-[var(--dashboard-accent-purple)]/10">
          <Activity className="w-5 h-5 text-[var(--dashboard-accent-purple)]" />
        </div>
        <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)]">
          How Your System Tends to Work
        </h2>
      </div>
      
      <div className="space-y-3 max-w-3xl">
        {observations.map((obs, index) => (
          <div 
            key={index}
            className="group flex items-start gap-4 p-4 rounded-xl border border-[var(--dashboard-card-border)]/50 bg-[var(--dashboard-card)]/60 backdrop-blur-sm hover:bg-[var(--dashboard-card-hover)] hover:border-[var(--dashboard-accent-purple)]/20 transition-all duration-300"
          >
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[var(--dashboard-accent-purple)]/10 text-xs font-semibold text-[var(--dashboard-accent-purple)] shrink-0 mt-0.5">
              {index + 1}
            </span>
            <p className="text-[var(--dashboard-text-secondary)] leading-relaxed">
              <span className="font-medium text-[var(--dashboard-text-primary)]">{obs.prefix}</span>{' '}
              {obs.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
