 

'use client'

import type { BaziResult, Pillar } from '@/lib/core/bazi'
import { ECMResults } from './ECMResults'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { RefreshCw, Download, MapPin, Clock } from 'lucide-react'

type ResultsMode = 'practitioner' | 'client'

interface BaziResultsProps {
  baziData: BaziResult
  onReset: () => void
  mode?: ResultsMode
}

// ───────────────────────────────────────────────────────────────────────────────
// Seasonal Authority Legend (Earthly Branches only)
// Keyed by branch Chinese character for zero ambiguity
// ───────────────────────────────────────────────────────────────────────────────
const BRANCH_SEASONAL_LEGEND: Record<string, { season: string; phase: string; note: string }> = {
  // 🌱 Spring — Wood Season
  寅: { season: '🌱 Spring — Wood Season', phase: 'Wood rising', note: 'Early spring. Yang Wood begins to grow.' },
  卯: { season: '🌱 Spring — Wood Season', phase: 'Wood peaking (旺)', note: 'Mid-spring. Wood at full authority.' },
  辰: { season: '🌱 Spring — Wood Season', phase: 'Wood declining → Earth takes over', note: 'Late spring. Wood withdraws; Earth consolidates.' },

  // 🔥 Summer — Fire Season
  巳: { season: '🔥 Summer — Fire Season', phase: 'Fire rising', note: 'Early summer. Fire qi is born.' },
  午: { season: '🔥 Summer — Fire Season', phase: 'Fire peaking (旺)', note: 'Mid-summer. Fire at maximum strength.' },
  未: { season: '🔥 Summer — Fire Season', phase: 'Fire declining → Earth takes over', note: 'Late summer. Fire retreats; Earth stabilizes.' },

  // 🍂 Autumn — Metal Season
  申: { season: '🍂 Autumn — Metal Season', phase: 'Metal rising', note: 'Early autumn. Metal is being forged.' },
  酉: { season: '🍂 Autumn — Metal Season', phase: 'Metal peaking (旺)', note: 'Mid-autumn. Metal holds full command.' },
  戌: { season: '🍂 Autumn — Metal Season', phase: 'Metal declining → Earth takes over', note: 'Late autumn. Metal withdraws; Earth consolidates.' },

  // ❄️ Winter — Water Season
  亥: { season: '❄️ Winter — Water Season', phase: 'Water rising', note: 'Early winter. Water qi is born.' },
  子: { season: '❄️ Winter — Water Season', phase: 'Water peaking (旺)', note: 'Mid-winter. Water at full authority.' },
  丑: { season: '❄️ Winter — Water Season', phase: 'Water declining → Earth takes over', note: 'Late winter. Water retreats; Earth stores.' },
}

// ───────────────────────────────────────────────────────────────────────────────
// Pillar Card
// ───────────────────────────────────────────────────────────────────────────────
function PillarDisplay({
  pillar,
  title,
  highlight = false,
}: Readonly<{ pillar: Pillar; title: string; highlight?: boolean }>) {
  return (
    <Card
      className={`text-center bg-card/40 backdrop-blur-md ${
        highlight ? 'border-2 border-[#FCD34D]' : 'border-border'
      }`}
    >
      <CardHeader className='pb-3'>
        <CardTitle className='text-base font-medium text-muted-foreground'>{title}</CardTitle>
      </CardHeader>

      <CardContent className='space-y-3'>
        {/* Big glyph: Stem+Branch characters */}
        <div className='text-5xl font-bold text-foreground'>
          {pillar.stem.chinese}
          {pillar.branch.chinese}
        </div>

        {/* Canon lines */}
        <div className='space-y-1'>
          {/* Stem */}
          <div className='text-sm text-foreground/90'>
            {pillar.stem.label} — {pillar.stem.pinyin} ({pillar.stem.chinese})
          </div>

          {/* Branch */}
          <div className='text-sm text-foreground/80'>
            {pillar.branch.label} — {pillar.branch.pinyin} ({pillar.branch.chinese})
          </div>

          {/* Animal mnemonic */}
          <div className='text-xs text-muted-foreground'>
            {pillar.branch.animal.chinese} · {pillar.branch.animal.pinyin} ({pillar.branch.animal.english})
          </div>
        </div>

        {/* Badges */}
        <div className='space-y-1'>
          <Badge variant='secondary' className='text-xs font-medium bg-[#9F7AEA]/20 text-[#9F7AEA]'>
            Stem: {pillar.stem.element} · {pillar.stem.polarity}
          </Badge>
          <div className='text-xs text-muted-foreground'>
            Branch: {pillar.branch.element} · {pillar.branch.polarity}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ───────────────────────────────────────────────────────────────────────────────
// Hidden Stems (藏干) block — practitioner view
// ───────────────────────────────────────────────────────────────────────────────
function HiddenStemsBlock({ chart }: Readonly<{ chart: BaziResult['chart'] }>) {
  const pillars = [
    { title: 'Hour', pillar: chart.hour },
    { title: 'Day', pillar: chart.day },
    { title: 'Month', pillar: chart.month },
    { title: 'Year', pillar: chart.year },
  ] as const

  const hasAnyHidden = pillars.some((p) => (p.pillar.branch.hiddenStems?.length ?? 0) > 0)
  if (!hasAnyHidden) return null

  return (
    <Card className='bg-card/40 backdrop-blur-md border-border'>
      <CardHeader>
        <CardTitle className='text-foreground'>Hidden Stems (藏干)</CardTitle>
        <CardDescription className='text-muted-foreground'>
          Branch storage layer for each pillar (practitioner view)
        </CardDescription>
      </CardHeader>

      <CardContent className='space-y-4'>
        {pillars.map(({ title, pillar }) => {
          const hs = pillar.branch.hiddenStems ?? []
          return (
            <div key={title} className='space-y-2'>
              <div className='text-sm text-foreground/85'>
                <span className='font-medium text-foreground'>{title} Branch:</span>{' '}
                {pillar.branch.pinyin} ({pillar.branch.chinese})
              </div>

              {hs.length === 0 ? (
                <div className='text-xs text-muted-foreground'>No hidden stems listed.</div>
              ) : (
                <div className='flex flex-wrap gap-2'>
                  {hs.map((s, idx) => (
                    <Badge
                      key={`${title}-hs-${idx}`}
                      variant='secondary'
                      className='text-xs font-medium bg-[#9F7AEA]/20 text-[#9F7AEA]'
                      title={s.label}
                    >
                      {s.pinyin} ({s.chinese}) · {s.label}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

// ───────────────────────────────────────────────────────────────────────────────
// Element Totals — client shows Visible only; practitioner shows Visible + Hidden + Total
// ───────────────────────────────────────────────────────────────────────────────
function ElementTotals({
  analysis,
  mode,
}: Readonly<{ analysis: BaziResult['analysis']; mode: ResultsMode }>) {
  const visible = analysis.elementCountsVisible
  const total = analysis.elementCountsTotal
  const order = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'] as const

  // Calculate hidden counts (Total - Visible)
  const hidden = order.reduce((acc, el) => {
    acc[el] = total[el] - visible[el]
    return acc
  }, {} as Record<typeof order[number], number>)

  return (
    <Card className='bg-card/40 backdrop-blur-md border-border'>
      <CardHeader>
        <CardTitle className='text-foreground'>Element Totals</CardTitle>
        <CardDescription className='text-muted-foreground'>
          {mode === 'client'
            ? 'Visible balance (stems + branches)'
            : 'Visible (stems + branches) + Hidden (藏干) = Total'}
        </CardDescription>
      </CardHeader>

      <CardContent className='space-y-3'>
        {/* Visible */}
        <div>
          <div className='text-sm font-medium text-foreground mb-2'>Visible</div>
          <div className='flex justify-start gap-2 md:gap-6'>
            {order.map((el) => (
              <div key={`vis-${el}`} className='text-center flex-1 min-w-0'>
                <div className='text-2xl md:text-3xl font-bold text-[#9F7AEA]'>{visible[el]}</div>
                <div className='text-xs md:text-sm text-foreground/80 truncate'>{el}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Hidden (practitioner only) */}
        {mode === 'practitioner' && (
          <div>
            <div className='text-sm font-medium text-foreground mb-2'>Hidden</div>
            <div className='flex justify-start gap-2 md:gap-6'>
              {order.map((el) => (
                <div key={`hid-${el}`} className='text-center flex-1 min-w-0'>
                  <div className='text-2xl md:text-3xl font-bold text-[#22d3ee]'>{hidden[el]}</div>
                  <div className='text-xs md:text-sm text-foreground/80 truncate'>{el}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Total (practitioner only) */}
        {mode === 'practitioner' && (
          <div>
            <div className='text-sm font-medium text-foreground mb-2'>Total</div>
            <div className='flex justify-start gap-2 md:gap-6'>
              {order.map((el) => (
                <div key={`tot-${el}`} className='text-center flex-1 min-w-0'>
                  <div className='text-2xl md:text-3xl font-bold text-[#FCD34D]'>{total[el]}</div>
                  <div className='text-xs md:text-sm text-foreground/80 truncate'>{el}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ───────────────────────────────────────────────────────────────────────────────
// Branch Seasonal Legend — practitioner view; only branches present in this chart
// ───────────────────────────────────────────────────────────────────────────────
function BranchLegend({ chart }: Readonly<{ chart: BaziResult['chart'] }>) {
  const branches = [chart.hour.branch, chart.day.branch, chart.month.branch, chart.year.branch]

  const uniqueByChar = Array.from(new Map(branches.map((b) => [b.chinese, b])).values())

  const legendItems = uniqueByChar
    .map((b) => ({ branch: b, info: BRANCH_SEASONAL_LEGEND[b.chinese] }))
    .filter((x) => Boolean(x.info))

  if (legendItems.length === 0) return null

  return (
    <Card className='bg-card/40 backdrop-blur-md border-border'>
      <CardHeader>
        <CardTitle className='text-foreground'>Legend — Seasonal Branch Notes</CardTitle>
        <CardDescription className='text-muted-foreground'>
          Seasonal authority notes for the Earthly Branches appearing in this chart
        </CardDescription>
      </CardHeader>

      <CardContent className='space-y-4'>
        {legendItems.map(({ branch, info }) => (
          <div key={`legend-${branch.chinese}`} className='space-y-1'>
            <div className='text-sm font-medium text-foreground/90'>{info!.season}</div>
            <div className='text-sm text-foreground/80'>
              • {branch.pinyin} ({branch.chinese}) → {info!.phase}
            </div>
            <div className='text-xs text-muted-foreground'>{info!.note}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// ───────────────────────────────────────────────────────────────────────────────
// Main component
// ───────────────────────────────────────────────────────────────────────────────
export function BaziResults({
  baziData,
  onReset,
  mode = 'practitioner',
}: Readonly<BaziResultsProps>) {
  const { personalInfo, chart, analysis } = baziData

  return (
    <div className='space-y-8'>
      {/* Header */}
      <Card className='bg-card/40 backdrop-blur-md border-border'>
        <CardHeader>
          <div>
            <CardTitle className='text-3xl mb-2 text-foreground'>{personalInfo.name}</CardTitle>
            <CardDescription className='text-base text-muted-foreground'>
              BaZi Four Pillars Chart (八字)
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <div className='grid md:grid-cols-2 gap-4 text-sm'>
            <div className='flex items-center gap-2 text-foreground/80'>
              <Clock className='h-4 w-4 text-[#22d3ee]' />
              <span className='font-medium'>Birth:</span>
              <span>
                {personalInfo.dateOfBirth} at {personalInfo.timeOfBirth}
              </span>
            </div>

            <div className='flex items-center gap-2 text-foreground/80'>
              <Clock className='h-4 w-4 text-[#22d3ee]' />
              <span className='font-medium'>Solar Time:</span>
              <span>
                {personalInfo.solarTime} ({personalInfo.solarCorrection > 0 ? '+' : ''}
                {personalInfo.solarCorrection} min)
              </span>
            </div>

            <div className='flex items-center gap-2 text-foreground/80'>
              <MapPin className='h-4 w-4 text-[#22d3ee]' />
              <span className='font-medium'>Location:</span>
              <span>{personalInfo.placeOfBirth}</span>
            </div>

            <div className='flex items-center gap-2 text-foreground/80'>
              <MapPin className='h-4 w-4 text-[#22d3ee]' />
              <span className='font-medium'>Timezone:</span>
              <span>
                {personalInfo.timezone} {personalInfo.isDST ? '(DST)' : ''}
              </span>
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
          ⭐ Day Pillar represents your Day Master (日主) — the core of your identity
        </p>
      </div>

      {/* Practitioner-only: Hidden stems */}
      {mode === 'practitioner' && <HiddenStemsBlock chart={chart} />}

      {/* Element totals */}
      <ElementTotals analysis={analysis} mode={mode} />

      {/* Practitioner-only: Seasonal branch legend */}
      {mode === 'practitioner' && <BranchLegend chart={chart} />}

      {/* ECM Results */}
      <ECMResults baziResult={baziData} />

      {/* Actions */}
      <div className='grid md:grid-cols-2 gap-4'>
        <Button
          size='lg'
          variant='outline'
          onClick={onReset}
          className='h-14 text-base border-[#22d3ee]/30 text-[#22d3ee] hover:bg-[#22d3ee]/10'
        >
          <RefreshCw className='mr-2 h-5 w-5' />
          Calculate Another Chart
        </Button>

        <Button
          size='lg'
          className='h-14 text-base bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90'
          disabled
        >
          <Download className='mr-2 h-5 w-5' />
          Download PDF Report (Coming Soon)
        </Button>
      </div>
    </div>
  )
}

