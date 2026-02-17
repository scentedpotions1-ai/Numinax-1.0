'use client'

import { StrengthItem, SensitivityItem } from '@/lib/types/constitutional'
import { Shield, Feather } from 'lucide-react'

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
    <section className="mb-14">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-emerald-500/10">
          <Shield className="w-5 h-5 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)]">
          Strengths & Sensitivities
        </h2>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
        {/* Primary Strengths */}
        <div className="relative">
          <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-emerald-500/20 to-transparent" />
          <div className="relative rounded-2xl bg-[var(--dashboard-card)] p-6 h-full">
            <div className="flex items-center gap-2 mb-5">
              <span className="w-1 h-5 rounded-full bg-emerald-400" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
                Primary Strengths
              </h3>
            </div>
            <ul className="space-y-3">
              {strengths.map((strength, index) => (
                <li 
                  key={index}
                  className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-emerald-500/5 transition-colors duration-200"
                >
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/15 mt-0.5 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  </span>
                  <span className="text-[var(--dashboard-text-secondary)] leading-relaxed">
                    {strength.capacity}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sensitive Systems */}
        <div className="relative">
          <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-purple-500/20 to-transparent" />
          <div className="relative rounded-2xl bg-[var(--dashboard-card)] p-6 h-full">
            <div className="flex items-center gap-2 mb-5">
              <span className="w-1 h-5 rounded-full bg-purple-400" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-purple-400">
                Sensitive Systems
              </h3>
            </div>
            <ul className="space-y-3">
              {sensitivities.map((sensitivity, index) => (
                <li 
                  key={index}
                  className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-purple-500/5 transition-colors duration-200"
                >
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-purple-500/15 mt-0.5 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  </span>
                  <span className="text-[var(--dashboard-text-secondary)] leading-relaxed">
                    {sensitivity.need}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Microcopy */}
      <div className="mt-6 flex items-center gap-2 max-w-2xl">
        <Feather className="w-3.5 h-3.5 text-[var(--dashboard-text-muted)] shrink-0" />
        <p className="text-sm text-[var(--dashboard-text-muted)] italic">
          Sensitive does not mean fragile. It means these systems respond quickly to how you live.
        </p>
      </div>
    </section>
  )
}
