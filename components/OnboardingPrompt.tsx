'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Sparkles } from 'lucide-react'
import Link from 'next/link'

export function OnboardingPrompt() {
  return (
    <Card className='bg-gradient-to-br from-purple-900/40 to-cyan-900/40 border-purple-500/30 shadow-xl mb-8'>
      <CardHeader>
        <div className='flex items-start space-x-4'>
          <div className='p-3 rounded-xl bg-purple-500/20 shrink-0'>
            <Sparkles className='h-6 w-6 text-purple-400' />
          </div>
          <div>
            <CardTitle className='text-2xl text-[#FAFAFA] mb-2'>
              Calculate Your Constitutional Genotype
            </CardTitle>
            <CardDescription className='text-base text-gray-300'>
              Unlock your personalized health protocol by providing your birth data. 
              This one-time calculation will reveal your elemental constitution and therapeutic pathways.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Button 
          asChild 
          className='w-full md:w-auto h-12 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-medium text-base'
        >
          <Link href='/onboarding/birth-data'>
            Start Calculation
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
