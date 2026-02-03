'use client'

import { StrengthItem, SensitivityItem } from '@/lib/types/constitutional'

interface StrengthsSensitivitiesProps {
  strengths: StrengthItem[]
  sensitivities: SensitivityItem[]
}

/**
 * Subsection C — "Your Strengths & Sensitivities (At a Glance)"
 * 
 * Two-column layout with reframed language:
 * - Strengths written as capacities
 * - Sensitivities written as needs
 * 
 * Reframes vulnerability as intelligence.
 */
export function StrengthsSensitivities({ strengths, sensitivities }: StrengthsSensitivitiesProps) {
  return (
    <section className="mb-12">
      <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)] mb-6">
        Strengths & Sensitivities
      </h2>
      
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl">
        {/* Primary Strengths */}
        <div>
          <h3 className="text-sm font-medium uppercase tracking-wider text-[var(--dashboard-accent)] mb-4">
            Primary Strengths
          </h3>
          <ul className="space-y-3">
            {strengths.map((strength, index) => (
              <li 
                key={index}
                className="flex items-start gap-3"
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                <span className="text-[var(--dashboard-text-secondary)]">
                  {strength.capacity}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Sensitive Systems */}
        <div>
          <h3 className="text-sm font-medium uppercase tracking-wider text-[var(--dashboard-accent-purple)] mb-4">
            Sensitive Systems
          </h3>
          <ul className="space-y-3">
            {sensitivities.map((sensitivity, index) => (
              <li 
                key={index}
                className="flex items-start gap-3"
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-purple-400 mt-2 shrink-0" />
                <span className="text-[var(--dashboard-text-secondary)]">
                  {sensitivity.need}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Microcopy */}
      <p className="mt-6 text-sm text-[var(--dashboard-text-muted)] italic max-w-2xl">
        Sensitive does not mean fragile. It means these systems respond quickly to how you live.
      </p>
    </section>
  )
}
