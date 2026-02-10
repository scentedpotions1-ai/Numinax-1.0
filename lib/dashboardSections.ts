import {
  Activity,
  Apple,
  Calendar,
  Dna,
  Droplet,
  Dumbbell,
  FileText,
  Flame,
  FlaskConical,
  Heart,
  LineChart,
  Pill,
  ShieldAlert,
  Wind,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface DashboardSection {
  id: string
  icon: LucideIcon
  title: string
  description: string
  href: string
  color: string
}

export const DASHBOARD_SECTIONS: DashboardSection[] = [
  {
    id: 'genotype',
    icon: Dna,
    title: 'Constitutional Genotype Overview',
    description: 'Explore your complete elemental composition and constitutional blueprint with interactive visualization.',
    href: '/dashboard/genotype',
    color: 'purple',
  },
  {
    id: 'diet',
    icon: Apple,
    title: 'Therapeutic Foods & Dietary Protocol',
    description: 'Personalized food recommendations based on your constitutional type to optimize metabolic function.',
    href: '/dashboard/diet',
    color: 'green',
  },
  {
    id: 'contraindications',
    icon: ShieldAlert,
    title: 'Contra-Indicated Foods & Neutralisation',
    description: 'Foods to avoid or neutralize based on your constitution to prevent inflammatory responses.',
    href: '/dashboard/contraindications',
    color: 'red',
  },
  {
    id: 'supplements',
    icon: Pill,
    title: 'Constitutional Supplement & Herbal Recommendations',
    description: 'Evidence-based supplement and botanical protocols tailored to your elemental imbalances.',
    href: '/dashboard/supplements',
    color: 'amber',
  },
  {
    id: 'aromatherapy',
    icon: Wind,
    title: 'Olfactory Rebalancing Protocol',
    description: 'Aromatic compounds and essential oils calibrated to your constitutional vulnerabilities.',
    href: '/dashboard/aromatherapy',
    color: 'cyan',
  },
  {
    id: 'breathwork',
    icon: Activity,
    title: 'Respiratory & Autonomic Regulation',
    description: 'Breathwork and nervous system modulation techniques for your constitutional pattern.',
    href: '/dashboard/breathwork',
    color: 'blue',
  },
  {
    id: 'exercise',
    icon: Dumbbell,
    title: 'Constitutional Movement & Exercise',
    description: 'Movement prescriptions that build resilience instead of depletion for your specific physiology.',
    href: '/dashboard/exercise',
    color: 'orange',
  },
  {
    id: 'chronobiology',
    icon: Calendar,
    title: 'Chronobiological & Seasonal Timing',
    description: 'Optimal windows for eating, sleeping, and detoxification based on your constitutional rhythms.',
    href: '/dashboard/chronobiology',
    color: 'indigo',
  },
  {
    id: 'allergies',
    icon: Flame,
    title: 'Constitutional Allergy & Sensitivity Analysis',
    description: 'Predicted sensitivities and allergen patterns based on your elemental constitution.',
    href: '/dashboard/allergies',
    color: 'rose',
  },
  {
    id: 'compatibility',
    icon: Heart,
    title: 'Sexual & Relational Compatibility',
    description: 'Constitutional compatibility analysis for romantic and professional relationships.',
    href: '/dashboard/compatibility',
    color: 'pink',
  },
  {
    id: 'epigenetics',
    icon: LineChart,
    title: 'Epigenetic Modulation Dashboard',
    description: 'Track your constitutional optimization progress with biomarker-inspired metrics.',
    href: '/dashboard/epigenetics',
    color: 'emerald',
  },
  {
    id: 'habits',
    icon: FlaskConical,
    title: 'Lifestyle Compliance & Habit Tracking',
    description: 'Monitor adherence to your constitutional protocol with intelligent feedback loops.',
    href: '/dashboard/habits',
    color: 'violet',
  },
  {
    id: 'counteractions',
    icon: Droplet,
    title: 'Counteraction Library',
    description: 'Emergency protocols for acute constitutional imbalances and reactive states.',
    href: '/dashboard/counteractions',
    color: 'teal',
  },
  {
    id: 'reports',
    icon: FileText,
    title: 'Report Generation & Export',
    description: 'Generate comprehensive PDF reports of your constitutional analysis and protocols.',
    href: '/dashboard/reports',
    color: 'slate',
  },
]

export const getSectionColorClasses = (color: string) => {
  const colors: Record<string, { bg: string; text: string; border: string }> = {
    purple: { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/30' },
    green: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' },
    red: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' },
    amber: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30' },
    cyan: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
    blue: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' },
    orange: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' },
    indigo: { bg: 'bg-indigo-500/20', text: 'text-indigo-400', border: 'border-indigo-500/30' },
    rose: { bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/30' },
    pink: { bg: 'bg-pink-500/20', text: 'text-pink-400', border: 'border-pink-500/30' },
    emerald: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
    violet: { bg: 'bg-violet-500/20', text: 'text-violet-400', border: 'border-violet-500/30' },
    teal: { bg: 'bg-teal-500/20', text: 'text-teal-400', border: 'border-teal-500/30' },
    slate: { bg: 'bg-slate-500/20', text: 'text-slate-400', border: 'border-slate-500/30' },
  }
  return colors[color] || colors.purple
}
