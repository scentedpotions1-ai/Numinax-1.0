'use client'

import { ConstitutionalOverview } from '@/lib/types/constitutional'
import { getSnapshotParagraph } from '@/lib/constitutionalOverview'
import { BookOpen } from 'lucide-react'

interface ConstitutionalSnapshotProps {
  overview: ConstitutionalOverview
}

/**
 * Subsection A — "Your Constitutional Snapshot"
 * 
 * The most important writing in the product.
 * Integrates constitution, subtype, organ hierarchy, and philosophy
 * without naming any of them.
 */
export function ConstitutionalSnapshot({ overview }: ConstitutionalSnapshotProps) {
  const paragraph = getSnapshotParagraph(overview)

  return (
    <section className="mb-14">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-[var(--dashboard-accent)]/10">
          <BookOpen className="w-5 h-5 text-[var(--dashboard-accent)]" />
        </div>
        <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)]">
          Your Constitutional Snapshot
        </h2>
      </div>
      
      <div className="relative">
        {/* Gradient border card */}
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-[var(--dashboard-accent)]/20 via-transparent to-[var(--dashboard-accent-purple)]/20" />
        <div className="relative rounded-2xl bg-[var(--dashboard-card)] p-6 md:p-8 backdrop-blur-sm">
          <div className="absolute top-6 left-6 text-[var(--dashboard-accent)]/15 text-6xl font-serif leading-none select-none">
            &ldquo;
          </div>
          <p className="relative text-lg md:text-xl leading-relaxed text-[var(--dashboard-text-secondary)] pl-6 md:pl-8 font-light">
            {paragraph}
          </p>
        </div>
      </div>
    </section>
  )
}
