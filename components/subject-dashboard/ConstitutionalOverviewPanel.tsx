'use client'

import { ConstitutionalOverview as ConstitutionalOverviewType } from '@/lib/types/constitutional'
import { ConstitutionalSnapshot } from './ConstitutionalSnapshot'
import { SystemTendencies } from './SystemTendencies'
import { StrengthsSensitivities } from './StrengthsSensitivities'
import { DailyLifeImpacts } from './DailyLifeImpacts'
import { ExplorationCTA } from './ExplorationCTA'
import { SectionGrid } from '@/components/SectionGrid'

interface ConstitutionalOverviewProps {
  overview: ConstitutionalOverviewType
  userName?: string
  lockedSectionIds?: string[]
}

/**
 * Constitutional Overview — The Panoramic Summary
 * 
 * This is the first thing users see when they enter their dashboard.
 * Not a table of contents. Not a teaser. A full, integrated self-portrait.
 * 
 * "Before I explore the rooms, show me the house."
 * 
 * Design Rules:
 * - This section is not collapsible
 * - It does not change monthly
 * - It is the home anchor
 * - Users should be able to re-read it anytime and feel grounded
 */
export function ConstitutionalOverviewPanel({ overview, userName, lockedSectionIds = [] }: ConstitutionalOverviewProps) {
  return (
    <div className="min-h-screen bg-[var(--dashboard-bg)]">
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Welcome Header */}
        <header className="mb-12">
          <h1 className="text-3xl md:text-4xl font-['Playfair_Display'] font-bold text-[var(--dashboard-text-primary)] mb-2">
            {userName ? `Welcome, ${userName}` : 'Your Constitution'}
          </h1>
          <p className="text-lg text-[var(--dashboard-text-secondary)]">
            This is who you are, according to Numinax.
          </p>
        </header>

        {/* Constitution Badge - Subtle, not prominent */}
        <div className="mb-10 pb-8 border-b border-[var(--dashboard-divider)]">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-[var(--dashboard-card-border)] bg-[var(--dashboard-card)]">
            <span className="w-2 h-2 rounded-full bg-[var(--dashboard-accent)]" />
            <span className="text-sm text-[var(--dashboard-text-secondary)]">
              {overview.ecmType}
              {overview.mode && overview.mode !== 'self-rooted' && (
                <span className="text-[var(--dashboard-text-muted)]">
                  {' · '}{overview.mode.replace(/_/g, '-')}
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Main Content Sections */}
        <main className="space-y-4">
          {/* A: Constitutional Snapshot */}
          <ConstitutionalSnapshot overview={overview} />

          {/* B: System Tendencies */}
          <SystemTendencies tendencies={overview.tendencies} />

          {/* C: Strengths & Sensitivities */}
          <StrengthsSensitivities 
            strengths={overview.strengths} 
            sensitivities={overview.sensitivities} 
          />

          {/* D: Daily Life Impacts */}
          <DailyLifeImpacts impacts={overview.dailyLifeImpacts} />

          {/* E: Exploration CTA */}
          <ExplorationCTA />

          {/* F: Full Section Index */}
          <section className="pt-10">
            <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)] mb-6">
              All 14 Sections
            </h2>
            <SectionGrid lockedIds={lockedSectionIds} />
          </section>
        </main>
      </div>
    </div>
  )
}
