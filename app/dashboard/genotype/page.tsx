'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ArrowLeft, Dna } from 'lucide-react'

export default function GenotypePage() {
  return (
    <div className='relative min-h-screen py-8 px-4 md:px-6'>
      <div className='max-w-5xl mx-auto'>
        {/* Back Button */}
        <Button variant='ghost' asChild className='mb-6'>
          <Link href='/dashboard'>
            <ArrowLeft className='h-4 w-4 mr-2' />
            Back to Dashboard
          </Link>
        </Button>

        {/* Header */}
        <div className='mb-8'>
          <div className='flex items-center space-x-4 mb-4'>
            <div className='p-3 rounded-xl bg-purple-500/20'>
              <Dna className='h-8 w-8 text-purple-400' />
            </div>
            <h1 className='text-4xl font-["Playfair_Display"] font-bold text-[#FAFAFA]'>
              Constitutional Genotype Overview
            </h1>
          </div>
          <p className='text-lg text-gray-400'>
            Explore your complete elemental composition and constitutional blueprint with interactive visualization.
          </p>
        </div>

        {/* Content */}
        <Card className='bg-card/40 backdrop-blur-md border-border p-8'>
          <div className='text-center py-12'>
            <p className='text-gray-400 text-lg'>
              Interactive elemental wheel and detailed genotype analysis coming soon...
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
