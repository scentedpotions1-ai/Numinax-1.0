'use client'

import Link from 'next/link'
import { EXPLORATION_SECTIONS, ExplorationSection } from '@/lib/types/constitutional'
import { ArrowRight } from 'lucide-react'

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
    <section className="pt-8 border-t border-[var(--dashboard-divider)]">
      {/* Copy */}
      <div className="mb-8">
        <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)] mb-3">
          Explore your blueprint
        </h2>
        <p className="text-[var(--dashboard-text-secondary)] max-w-xl">
          Each section below looks at one aspect of this overview in more depth.
          <br />
          <span className="text-[var(--dashboard-text-muted)]">
            You don't need to read everything at once.
          </span>
        </p>
      </div>

      {/* Section Links */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((section) => (
          <Link
            key={section.id}
            href={section.href}
            className="group block p-4 rounded-lg border border-[var(--dashboard-card-border)] bg-[var(--dashboard-card)] hover:bg-[var(--dashboard-card-hover)] hover:border-[var(--dashboard-accent)]/30 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-[var(--dashboard-text-primary)] group-hover:text-[var(--dashboard-accent)] transition-colors">
                {section.label}
              </span>
              <ArrowRight className="w-4 h-4 text-[var(--dashboard-text-muted)] group-hover:text-[var(--dashboard-accent)] group-hover:translate-x-0.5 transition-all" />
            </div>
            {section.description && (
              <p className="mt-1 text-xs text-[var(--dashboard-text-muted)]">
                {section.description}
              </p>
            )}
          </Link>
        ))}
      </div>
    </section>
  )
}
