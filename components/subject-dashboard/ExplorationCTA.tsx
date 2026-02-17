'use client'

import Link from 'next/link'
import { EXPLORATION_SECTIONS, ExplorationSection } from '@/lib/types/constitutional'
import { ArrowRight, Map } from 'lucide-react'

interface ExplorationCTAProps {
  sections?: ExplorationSection[]
}

/**
 * Subsection E — Orientation CTA (Soft, Invitational)
 * 
 * No "Start here." No urgency.
 * Invites exploration without obligation.
 */
export function ExplorationCTA({ sections = EXPLORATION_SECTIONS }: ExplorationCTAProps) {
  return (
    <section className="pt-10">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--dashboard-divider)] to-transparent mb-10" />
      
      {/* Copy */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-[var(--dashboard-accent)]/10">
            <Map className="w-5 h-5 text-[var(--dashboard-accent)]" />
          </div>
          <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)]">
            Explore your blueprint
          </h2>
        </div>
        <p className="text-[var(--dashboard-text-secondary)] max-w-xl ml-12">
          Each section below looks at one aspect of this overview in more depth.
          <br />
          <span className="text-[var(--dashboard-text-muted)] text-sm">
            You don&apos;t need to read everything at once.
          </span>
        </p>
      </div>

      {/* Section Links */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((section) => (
          <Link
            key={section.id}
            href={section.href}
            className="group relative block p-5 rounded-xl border border-[var(--dashboard-card-border)]/50 bg-[var(--dashboard-card)]/60 backdrop-blur-sm hover:bg-[var(--dashboard-card-hover)] hover:border-[var(--dashboard-accent)]/30 hover:shadow-[0_0_20px_rgba(34,211,238,0.06)] transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium text-[var(--dashboard-text-primary)] group-hover:text-[var(--dashboard-accent)] transition-colors">
                {section.label}
              </span>
              <ArrowRight className="w-4 h-4 text-[var(--dashboard-text-muted)] group-hover:text-[var(--dashboard-accent)] group-hover:translate-x-1 transition-all duration-300" />
            </div>
            {section.description && (
              <p className="text-xs text-[var(--dashboard-text-muted)] leading-relaxed">
                {section.description}
              </p>
            )}
          </Link>
        ))}
      </div>
    </section>
  )
}
