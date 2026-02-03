'use client'

import * as React from "react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/providers/ThemeProvider"

const DashboardCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  
  return (
    <div
      ref={ref}
      className={cn(
        "rounded-lg border shadow-sm transition-colors duration-200",
        "bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)] text-[var(--dashboard-text-primary)]",
        className
      )}
      {...props}
    />
  )
})
DashboardCard.displayName = "DashboardCard"

const DashboardCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
))
DashboardCardHeader.displayName = "DashboardCardHeader"

const DashboardCardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight text-[var(--dashboard-text-primary)] transition-colors duration-200",
      className
    )}
    {...props}
  />
))
DashboardCardTitle.displayName = "DashboardCardTitle"

const DashboardCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-sm text-[var(--dashboard-text-secondary)] transition-colors duration-200",
      className
    )}
    {...props}
  />
))
DashboardCardDescription.displayName = "DashboardCardDescription"

const DashboardCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
DashboardCardContent.displayName = "DashboardCardContent"

const DashboardCardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
DashboardCardFooter.displayName = "DashboardCardFooter"

export { 
  DashboardCard, 
  DashboardCardHeader, 
  DashboardCardFooter, 
  DashboardCardTitle, 
  DashboardCardDescription, 
  DashboardCardContent 
}
