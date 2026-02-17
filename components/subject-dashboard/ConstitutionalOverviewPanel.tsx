'use client'

import { ConstitutionalOverview as ConstitutionalOverviewType } from '@/lib/types/constitutional'
import { ConstitutionalSnapshot } from './ConstitutionalSnapshot'
import { SystemTendencies } from './SystemTendencies'
import { StrengthsSensitivities } from './StrengthsSensitivities'
import { DailyLifeImpacts } from './DailyLifeImpacts'
import { ExplorationCTA } from './ExplorationCTA'
import { SectionGrid } from '@/components/SectionGrid'
import { Sparkles } from 'lucide-react'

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
    <div className="min-h-screen bg-[var(--dashboard-bg)] relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-[var(--dashboard-accent)]/5 blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] rounded-full bg-[var(--dashboard-accent-purple)]/5 blur-[120px]" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-16">
        {/* Welcome Header — Hero style */}
        <header className="mb-14 animate-[fadeIn_0.6s_ease-out]">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-[var(--dashboard-accent)] opacity-70" />
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--dashboard-accent)]">
              Constitutional Report
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-['Playfair_Display'] font-bold text-[var(--dashboard-text-primary)] mb-3 leading-tight">
            {userName ? `Welcome, ${userName}` : 'Your Constitution'}
          </h1>
          <p className="text-lg text-[var(--dashboard-text-secondary)] max-w-xl">
            This is who you are, according to Numinax.
          </p>
        </header>

        {/* Constitution Badge — Elegant pill with glow */}
        <div className="mb-12 pb-10 border-b border-[var(--dashboard-divider)]/50 animate-[fadeIn_0.8s_ease-out]">
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full border border-[var(--dashboard-accent)]/20 bg-[var(--dashboard-card)]/80 backdrop-blur-sm shadow-[0_0_20px_rgba(34,211,238,0.06)]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--dashboard-accent)] opacity-30" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--dashboard-accent)]" />
            </span>
            <span className="text-sm font-medium text-[var(--dashboard-text-primary)]">
              {overview.ecmType}
              {overview.mode && overview.mode !== 'self-rooted' && (
                <span className="text-[var(--dashboard-text-muted)] font-normal">
                  {' · '}{overview.mode.replace(/_/g, '-')}
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Main Content Sections */}
        <main className="space-y-6">
          {/* A: Constitutional Snapshot */}
          <div className="animate-[fadeIn_0.9s_ease-out]">
            <ConstitutionalSnapshot overview={overview} />
          </div>

          {/* B: System Tendencies */}
          <div className="animate-[fadeIn_1s_ease-out]">
            <SystemTendencies tendencies={overview.tendencies} />
          </div>

          {/* C: Strengths & Sensitivities */}
          <div className="animate-[fadeIn_1.1s_ease-out]">
            <StrengthsSensitivities 
              strengths={overview.strengths} 
              sensitivities={overview.sensitivities} 
            />
          </div>

          {/* D: Daily Life Impacts */}
          <div className="animate-[fadeIn_1.2s_ease-out]">
            <DailyLifeImpacts impacts={overview.dailyLifeImpacts} />
          </div>

          {/* E: Exploration CTA */}
          <div className="animate-[fadeIn_1.3s_ease-out]">
            <ExplorationCTA />
          </div>

          {/* F: Full Section Index */}
          <section className="pt-12 animate-[fadeIn_1.4s_ease-out]">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--dashboard-divider)] to-transparent" />
              <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)] shrink-0">
                All 14 Sections
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--dashboard-divider)] to-transparent" />
            </div>
            <SectionGrid lockedIds={lockedSectionIds} />
          </section>
        </main>
      </div>
    </div>
  )
}
