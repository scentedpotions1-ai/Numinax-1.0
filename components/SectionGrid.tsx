import Link from 'next/link'
import { ArrowRight, Lock } from 'lucide-react'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
          <Card
            className={cn(
              'bg-card/40 backdrop-blur-md border-border transition-all duration-300 group',
              isLocked ? 'cursor-not-allowed opacity-80' : 'hover:border-purple-500/50 cursor-pointer'
            )}
          >
            <CardHeader>
              <div className='flex items-start justify-between'>
                <div className='flex items-start space-x-4'>
                  <div className={cn('p-3 rounded-xl shrink-0', colors.bg)}>
                    <Icon className={cn('h-6 w-6', colors.text)} />
                  </div>
                  <div className='flex-1'>
                    <CardTitle className='text-xl text-[var(--dashboard-text-primary)] mb-2 group-hover:text-purple-400 transition-colors'>
                      {section.title}
                    </CardTitle>
                    <CardDescription className='text-base text-[var(--dashboard-text-secondary)]'>
                      {section.description}
                    </CardDescription>
                  </div>
                </div>
                {isLocked ? (
                  <div className='flex items-center gap-2 text-xs text-[var(--dashboard-text-muted)] shrink-0'>
                    <Lock className='h-4 w-4' />
                    Locked
                  </div>
                ) : (
                  <ArrowRight className='h-5 w-5 text-muted-foreground group-hover:text-purple-400 group-hover:translate-x-1 transition-all shrink-0' />
                )}
              </div>
            </CardHeader>
          </Card>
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
