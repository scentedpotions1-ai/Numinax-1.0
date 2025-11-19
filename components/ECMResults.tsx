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
      <Card className='border-2'>
        <CardContent className='py-12 text-center'>
          <Loader2 className='h-8 w-8 animate-spin mx-auto mb-4 text-purple-600' />
          <p className='text-gray-600'>Loading ECM analysis...</p>
        </CardContent>
      </Card>
    )
  }

  if (ecmResult.error || !ecmResult.success) {
    return (
      <Card className='border-2 border-red-200 bg-red-50'>
        <CardHeader>
          <CardTitle className='text-red-700'>ECM Analysis Error</CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-red-600'>{ecmResult.error || 'Analysis failed'}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className='space-y-6'>
      <Card className='border-2 bg-gradient-to-br from-green-50 to-emerald-50'>
        <CardHeader>
          <CardTitle className='text-2xl'>Eight Constitution Medicine Analysis</CardTitle>
          <CardDescription className='text-base'>Your constitutional type and elemental balance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <div>
              <p className='text-sm font-medium text-gray-600 mb-2'>Constitution Type</p>
              <div className='text-4xl font-bold text-green-600 mb-3'>
                {ecmResult.type}
              </div>
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <p className='text-sm font-medium text-gray-600'>Base Element</p>
                <p className='text-lg font-semibold'>{ecmResult.baseElement}</p>
              </div>
              <div>
                <p className='text-sm font-medium text-gray-600'>Polarity</p>
                <p className='text-lg font-semibold'>{ecmResult.polarity}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {ecmResult.analysis && (
        <>
          <Card className='border-2'>
            <CardHeader>
              <CardTitle>Element Root Strength</CardTitle>
              <CardDescription>Strength of each element in your chart</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='overflow-x-auto'>
                <table className='w-full text-sm'>
                  <thead>
                    <tr className='border-b-2 border-gray-300'>
                      <th className='text-left py-3 px-4 font-semibold text-gray-700'>Element</th>
                      <th className='text-center py-3 px-4 font-semibold text-gray-700'>Root Strength</th>
                      <th className='text-center py-3 px-4 font-semibold text-gray-700'>Status</th>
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
                            className={`border-b ${isBase ? 'bg-green-50 font-semibold' : idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                          >
                            <td className='py-3 px-4'>
                              {element} {isBase && '⭐'}
                            </td>
                            <td className='text-center py-3 px-4'>
                              {(strength as number).toFixed(1)}
                            </td>
                            <td className='text-center py-3 px-4'>
                              <Badge variant={isBase ? 'default' : 'secondary'}>
                                {isBase ? 'Base Element' : ecmResult.analysis?.candidates.includes(element) ? 'Candidate' : 'Not Rooted'}
                              </Badge>
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
              <p className='text-xs text-gray-500 mt-4'>
                Root weights: Branch = 2.0, Visible Stem = 1.0
              </p>
            </CardContent>
          </Card>

          <Card className='border-2'>
            <CardHeader>
              <CardTitle>Generating Cycle Stability</CardTitle>
              <CardDescription>Analysis of elemental relationships and stability</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='overflow-x-auto'>
                <table className='w-full text-xs'>
                  <thead>
                    <tr className='border-b-2 border-gray-300'>
                      <th className='text-left py-2 px-2 font-semibold text-gray-700'>Element</th>
                      <th className='text-center py-2 px-2 font-semibold text-gray-700'>Self</th>
                      <th className='text-center py-2 px-2 font-semibold text-gray-700'>Parent</th>
                      <th className='text-center py-2 px-2 font-semibold text-gray-700'>Child</th>
                      <th className='text-center py-2 px-2 font-semibold text-gray-700'>Bilateral?</th>
                      <th className='text-center py-2 px-2 font-semibold text-gray-700'>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ecmResult.analysis.candidates.map((element, idx) => {
                      const stability = ecmResult.analysis!.stabilityAnalysis[element]
                      const isSelected = element === ecmResult.baseElement
                      return (
                        <tr 
                          key={element} 
                          className={`border-b ${isSelected ? 'bg-green-50 font-semibold' : idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                        >
                          <td className='py-2 px-2'>
                            {element} {isSelected && '⭐'}
                          </td>
                          <td className='text-center py-2 px-2'>
                            {stability.selfStrength.toFixed(1)}
                          </td>
                          <td className='text-center py-2 px-2'>
                            {stability.parentStrength.toFixed(1)}
                          </td>
                          <td className='text-center py-2 px-2'>
                            {stability.childStrength.toFixed(1)}
                          </td>
                          <td className='text-center py-2 px-2'>
                            <span className={stability.hasBilateralSupport ? 'text-green-600' : 'text-red-600'}>
                              {stability.hasBilateralSupport ? '✓ Yes' : '✗ No'}
                            </span>
                          </td>
                          <td className='text-center py-2 px-2'>
                            <Badge variant={stability.isStable ? 'default' : 'secondary'}>
                              {stability.isStable ? 'STABLE' : 'Unstable'}
                            </Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <p className='text-xs text-gray-500 mt-4'>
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
