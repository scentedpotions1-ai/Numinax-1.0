'use client'

import { ConstitutionalOverview } from '@/lib/types/constitutional'
import { getSnapshotParagraph } from '@/lib/constitutionalOverview'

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
    <section className="mb-12">
      <h2 className="text-2xl font-['Playfair_Display'] font-semibold text-[var(--dashboard-text-primary)] mb-6">
        Your Constitutional Snapshot
      </h2>
      
      <div className="max-w-3xl">
        <p className="text-lg leading-relaxed text-[var(--dashboard-text-secondary)]">
          {paragraph}
        </p>
      </div>
    </section>
  )
}
