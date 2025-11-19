'use client'

import { useState, useEffect } from 'react'
import { BaziResult } from '@/lib/core/bazi'
import { transformBaziToECM } from '@/lib/baziToEcm'
import { determineECMType, ECMTypeResult } from '@/lib/ecmType'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Loader2 } from 'lucide-react'

interface ECMResultsProps {
  baziResult: BaziResult
}

export function ECMResults({ baziResult }: ECMResultsProps) {
  const [ecmResult, setEcmResult] = useState<ECMTypeResult | null>(null)

  useEffect(() => {
    try {
      // Step 1: Transform BaZi to ECM format
      const ecmChart = transformBaziToECM(baziResult)
      
      // Step 2: Calculate ECM type
      const result = determineECMType(ecmChart)
      
      // Step 3: Set result for display
      setEcmResult(result)
    } catch (error) {
      console.error('ECM calculation error:', error)
      setEcmResult({
        success: false,
        error: error instanceof Error ? error.message : 'Analysis failed',
        type: '',
        baseElement: '',
        polarity: ''
      })
    }
  }, [baziResult])

  if (!ecmResult) {
    return (
      <Card className='bg-card/40 backdrop-blur-md border-border'>
        <CardContent className='py-12 text-center'>
          <Loader2 className='h-8 w-8 animate-spin mx-auto mb-4 text-[#9F7AEA]' />
          <p className='text-muted-foreground'>Loading ECM analysis...</p>
        </CardContent>
      </Card>
    )
  }

  if (ecmResult.error || !ecmResult.success) {
    return (
      <Card className='bg-card/40 backdrop-blur-md border-red-500/30'>
        <CardHeader>
          <CardTitle className='text-red-400'>ECM Analysis Error</CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-red-300'>{ecmResult.error || 'Analysis failed'}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className='space-y-6'>
      <Card className='bg-card/40 backdrop-blur-md border-[#22d3ee]/30'>
        <CardHeader>
          <CardTitle className='text-2xl text-foreground'>Eight Constitution Medicine Analysis</CardTitle>
          <CardDescription className='text-base text-muted-foreground'>Your constitutional type and elemental balance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <div>
              <p className='text-sm font-medium text-muted-foreground mb-2'>Constitution Type</p>
              <div className='text-4xl font-bold text-[#22d3ee] mb-3'>
                {ecmResult.type}
              </div>
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <p className='text-sm font-medium text-muted-foreground'>Base Element</p>
                <p className='text-lg font-semibold text-foreground'>{ecmResult.baseElement}</p>
              </div>
              <div>
                <p className='text-sm font-medium text-muted-foreground'>Polarity</p>
                <p className='text-lg font-semibold text-foreground'>{ecmResult.polarity}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {ecmResult.analysis && (
        <>
          <Card className='bg-card/40 backdrop-blur-md border-border'>
            <CardHeader>
              <CardTitle className='text-foreground'>Element Root Strength</CardTitle>
              <CardDescription className='text-muted-foreground'>Strength of each element in your chart</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='overflow-x-auto'>
                <table className='w-full text-sm'>
                  <thead>
                    <tr className='border-b-2 border-border'>
                      <th className='text-left py-3 px-4 font-semibold text-foreground'>Element</th>
                      <th className='text-center py-3 px-4 font-semibold text-foreground'>Root Strength</th>
                      <th className='text-center py-3 px-4 font-semibold text-foreground'>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(ecmResult.analysis.roots)
                      .sort(([, a], [, b]) => (b as number) - (a as number))
                      .map(([element, strength], idx) => {
                        const isBase = element === ecmResult.baseElement
                        return (
                          <tr 
                            key={element} 
                            className={`border-b border-border ${isBase ? 'bg-[#22d3ee]/10 font-semibold' : idx % 2 === 0 ? 'bg-transparent' : 'bg-card/20'}`}
                          >
                            <td className='py-3 px-4 text-foreground'>
                              {element} {isBase && '⭐'}
                            </td>
                            <td className='text-center py-3 px-4 text-foreground'>
                              {(strength as number).toFixed(1)}
                            </td>
                            <td className='text-center py-3 px-4'>
                              <Badge variant={isBase ? 'default' : 'secondary'} className={isBase ? 'bg-[#22d3ee] text-[#0B0E1A]' : 'bg-card/40'}>
                                {isBase ? 'Base Element' : ecmResult.analysis?.candidates.includes(element) ? 'Candidate' : 'Not Rooted'}
                              </Badge>
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
              <p className='text-xs text-muted-foreground mt-4'>
                Root weights: Branch = 2.0, Visible Stem = 1.0
              </p>
            </CardContent>
          </Card>

          <Card className='bg-card/40 backdrop-blur-md border-border'>
            <CardHeader>
              <CardTitle className='text-foreground'>Generating Cycle Stability</CardTitle>
              <CardDescription className='text-muted-foreground'>Analysis of elemental relationships and stability</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='overflow-x-auto'>
                <table className='w-full text-xs'>
                  <thead>
                    <tr className='border-b-2 border-border'>
                      <th className='text-left py-2 px-2 font-semibold text-foreground'>Element</th>
                      <th className='text-center py-2 px-2 font-semibold text-foreground'>Self</th>
                      <th className='text-center py-2 px-2 font-semibold text-foreground'>Parent</th>
                      <th className='text-center py-2 px-2 font-semibold text-foreground'>Child</th>
                      <th className='text-center py-2 px-2 font-semibold text-foreground'>Bilateral?</th>
                      <th className='text-center py-2 px-2 font-semibold text-foreground'>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ecmResult.analysis.candidates.map((element, idx) => {
                      const stability = ecmResult.analysis!.stabilityAnalysis[element]
                      const isSelected = element === ecmResult.baseElement
                      return (
                        <tr 
                          key={element} 
                          className={`border-b border-border ${isSelected ? 'bg-[#22d3ee]/10 font-semibold' : idx % 2 === 0 ? 'bg-transparent' : 'bg-card/20'}`}
                        >
                          <td className='py-2 px-2 text-foreground'>
                            {element} {isSelected && '⭐'}
                          </td>
                          <td className='text-center py-2 px-2 text-foreground'>
                            {stability.selfStrength.toFixed(1)}
                          </td>
                          <td className='text-center py-2 px-2 text-foreground'>
                            {stability.parentStrength.toFixed(1)}
                          </td>
                          <td className='text-center py-2 px-2 text-foreground'>
                            {stability.childStrength.toFixed(1)}
                          </td>
                          <td className='text-center py-2 px-2'>
                            <span className={stability.hasBilateralSupport ? 'text-[#22d3ee]' : 'text-red-400'}>
                              {stability.hasBilateralSupport ? '✓ Yes' : '✗ No'}
                            </span>
                          </td>
                          <td className='text-center py-2 px-2'>
                            <Badge variant={stability.isStable ? 'default' : 'secondary'} className={stability.isStable ? 'bg-[#22d3ee] text-[#0B0E1A]' : 'bg-card/40'}>
                              {stability.isStable ? 'STABLE' : 'Unstable'}
                            </Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <p className='text-xs text-muted-foreground mt-4'>
                <strong>Stable elements must have:</strong> (1) Bilateral support (parent & child both exist), 
                (2) NOT over-demanding from parent, (3) Parent is also NOT over-demanding
              </p>
            </CardContent>
          </Card>
        </>
      )}

    </div>
  )
}
