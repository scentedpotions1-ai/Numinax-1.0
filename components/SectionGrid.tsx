import Link from 'next/link'
import { ArrowRight, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DASHBOARD_SECTIONS, DashboardSection, getSectionColorClasses } from '@/lib/dashboardSections'

interface SectionGridProps {
  sections?: DashboardSection[]
  lockedIds?: string[]
}

export function SectionGrid({ sections = DASHBOARD_SECTIONS, lockedIds = [] }: SectionGridProps) {
  return (
    <div className='space-y-4'>
      {sections.map((section) => {
        const Icon = section.icon
        const colors = getSectionColorClasses(section.color)
        const isLocked = lockedIds.includes(section.id)

        const content = (
          <div
            className={cn(
              'rounded-xl border border-[var(--dashboard-card-border)]/50 bg-[var(--dashboard-card)]/60 backdrop-blur-sm p-5 transition-all duration-300 group',
              isLocked 
                ? 'cursor-not-allowed opacity-60' 
                : 'hover:bg-[var(--dashboard-card-hover)] hover:border-[var(--dashboard-accent-purple)]/30 hover:shadow-[0_0_24px_rgba(168,85,247,0.06)] cursor-pointer'
            )}
          >
            <div className='flex items-start justify-between'>
              <div className='flex items-start space-x-4'>
                <div className={cn('p-3 rounded-xl shrink-0', colors.bg)}>
                  <Icon className={cn('h-5 w-5', colors.text)} />
                </div>
                <div className='flex-1'>
                  <h3 className='text-lg font-semibold text-[var(--dashboard-text-primary)] mb-1.5 group-hover:text-[var(--dashboard-accent-purple)] transition-colors'>
                    {section.title}
                  </h3>
                  <p className='text-sm text-[var(--dashboard-text-secondary)] leading-relaxed'>
                    {section.description}
                  </p>
                </div>
              </div>
              {isLocked ? (
                <div className='flex items-center gap-1.5 text-xs text-[var(--dashboard-text-muted)] shrink-0 ml-4'>
                  <Lock className='h-3.5 w-3.5' />
                  <span className='hidden sm:inline'>Locked</span>
                </div>
              ) : (
                <ArrowRight className='h-5 w-5 text-[var(--dashboard-text-muted)] group-hover:text-[var(--dashboard-accent-purple)] group-hover:translate-x-1 transition-all duration-300 shrink-0 ml-4' />
              )}
            </div>
          </div>
        )

        if (isLocked) {
          return (
            <div key={section.id} aria-disabled='true'>
              {content}
            </div>
          )
        }

        return (
          <Link key={section.id} href={section.href}>
            {content}
          </Link>
        )
      })}
    </div>
  )
}
