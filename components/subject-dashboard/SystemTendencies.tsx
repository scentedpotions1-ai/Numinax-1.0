'use client'

import { SystemTendency } from '@/lib/types/constitutional'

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
    <section className="mb-12">
      <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)] mb-6">
        How Your System Tends to Work
      </h2>
      
      <div className="space-y-4 max-w-2xl">
        {observations.map((obs, index) => (
          <div 
            key={index}
            className="flex items-start gap-3"
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--dashboard-accent)] mt-2.5 shrink-0" />
            <p className="text-[var(--dashboard-text-secondary)] leading-relaxed">
              <span className="text-[var(--dashboard-text-primary)]">{obs.prefix}</span>{' '}
              {obs.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
