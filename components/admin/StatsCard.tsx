'use client'

import { Card, CardContent } from '@/components/ui/card'
import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  trend?: {
    value: number
    isPositive: boolean
  }
  className?: string
}

export function StatsCard({ title, value, description, icon: Icon, trend, className }: Readonly<StatsCardProps>) {
  return (
    <Card className={cn(
      "transition-colors duration-200",
      className
    )}>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="text-sm font-medium text-[var(--dashboard-text-secondary)] mb-1 transition-colors duration-200">{title}</div>
            <div className="text-3xl font-bold text-[var(--dashboard-text-primary)] transition-colors duration-200">{value}</div>
            {description && (
              <p className="text-xs text-[var(--dashboard-text-muted)] mt-1 transition-colors duration-200">{description}</p>
            )}
            {trend && (
              <div className={`text-xs mt-1 flex items-center gap-1 ${
                trend.isPositive ? 'text-green-500' : 'text-red-500'
              }`}>
                <span>{trend.isPositive ? '↑' : '↓'}</span>
                <span>{Math.abs(trend.value)}%</span>
              </div>
            )}
          </div>
          <div className="ml-4">
            <Icon className="h-8 w-8 text-[var(--dashboard-text-muted)] transition-colors duration-200" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
