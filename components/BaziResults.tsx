'use client'

import { BaziResult, Pillar } from '@/lib/core/bazi'
import { ECMResults } from './ECMResults'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { RefreshCw, Download, MapPin, Clock } from 'lucide-react'

interface BaziResultsProps {
  baziData: BaziResult
  onReset: () => void
}

function PillarDisplay({ pillar, title, highlight = false }: { pillar: Pillar; title: string; highlight?: boolean }) {
  return (
    <Card className={`text-center bg-card/40 backdrop-blur-md ${highlight ? 'border-2 border-[#FCD34D]' : 'border-border'}`}>
      <CardHeader className='pb-3'>
        <CardTitle className='text-base font-medium text-muted-foreground'>{title}</CardTitle>
      </CardHeader>
      <CardContent className='space-y-3'>
        <div className='text-5xl font-bold text-foreground'>
          {pillar.stem.chinese}{pillar.branch.chinese}
        </div>
        
        <div className='text-sm text-foreground/80'>
          {pillar.stem.english} {pillar.branch.english}
        </div>
        
        <div className='space-y-1'>
          <Badge variant='secondary' className='text-xs font-medium bg-[#9F7AEA]/20 text-[#9F7AEA]'>
            {pillar.stem.element}
          </Badge>
          <div className='text-xs text-muted-foreground'>
            {pillar.branch.element}
          </div>
          <div className='text-xs text-muted-foreground'>
            ({pillar.branch.animal})
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function BaziResults({ baziData, onReset }: BaziResultsProps) {
  const { personalInfo, chart, analysis } = baziData

  return (
    <div className='space-y-8'>
      {/* Header */}
      <Card className='bg-card/40 backdrop-blur-md border-border'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <div>
              <CardTitle className='text-3xl mb-2 text-foreground'>{personalInfo.name}</CardTitle>
              <CardDescription className='text-base text-muted-foreground'>
                BaZi Four Pillars Chart (八字)
              </CardDescription>
            </div>
            <Badge className='text-lg px-4 py-2 bg-[#FCD34D] text-[#0B0E1A]'>
              {analysis.constitution}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className='grid md:grid-cols-2 gap-4 text-sm'>
            <div className='flex items-center gap-2 text-foreground/80'>
              <Clock className='h-4 w-4 text-[#22d3ee]' />
              <span className='font-medium'>Birth:</span>
              <span>{personalInfo.dateOfBirth} at {personalInfo.timeOfBirth}</span>
            </div>
            <div className='flex items-center gap-2 text-foreground/80'>
              <Clock className='h-4 w-4 text-[#22d3ee]' />
              <span className='font-medium'>Solar Time:</span>
              <span>{personalInfo.solarTime} ({personalInfo.solarCorrection > 0 ? '+' : ''}{personalInfo.solarCorrection} min)</span>
            </div>
            <div className='flex items-center gap-2 text-foreground/80'>
              <MapPin className='h-4 w-4 text-[#22d3ee]' />
              <span className='font-medium'>Location:</span>
              <span>{personalInfo.placeOfBirth}</span>
            </div>
            <div className='flex items-center gap-2 text-foreground/80'>
              <MapPin className='h-4 w-4 text-[#22d3ee]' />
              <span className='font-medium'>Timezone:</span>
              <span>{personalInfo.timezone} {personalInfo.isDST ? '(DST)' : ''}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Four Pillars */}
      <div>
        <h2 className='text-2xl font-bold mb-6 text-center text-foreground'>Four Pillars (四柱)</h2>
        <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
          <PillarDisplay pillar={chart.hour} title='Hour Pillar (时柱)' />
          <PillarDisplay pillar={chart.day} title='Day Pillar (日柱) ⭐' highlight />
          <PillarDisplay pillar={chart.month} title='Month Pillar (月柱)' />
          <PillarDisplay pillar={chart.year} title='Year Pillar (年柱)' />
        </div>
        <p className='text-center text-sm text-muted-foreground mt-4'>
          ⭐ Day Pillar represents your Day Master (日主) - the core of your identity
        </p>
      </div>

      {/* Element Distribution */}
      <Card className='bg-card/40 backdrop-blur-md border-border'>
        <CardHeader>
          <CardTitle className='text-foreground'>Element Distribution</CardTitle>
          <CardDescription className='text-muted-foreground'>Balance of Five Elements in your chart</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-5 gap-4'>
            {Object.entries(analysis.elements).map(([element, count]) => (
              <div key={element} className='text-center'>
                <div className='text-3xl font-bold text-[#9F7AEA]'>{count}</div>
                <div className='text-sm text-foreground/80'>{element}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ECM Results */}
      <ECMResults baziResult={baziData} />

      {/* Actions */}
      <div className='grid md:grid-cols-2 gap-4'>
        <Button size='lg' variant='outline' onClick={onReset} className='h-14 text-base border-[#22d3ee]/30 text-[#22d3ee] hover:bg-[#22d3ee]/10'>
          <RefreshCw className='mr-2 h-5 w-5' />
          Calculate Another Chart
        </Button>
        <Button size='lg' className='h-14 text-base bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90' disabled>
          <Download className='mr-2 h-5 w-5' />
          Download PDF Report (Coming Soon)
        </Button>
      </div>
    </div>
  )
}
