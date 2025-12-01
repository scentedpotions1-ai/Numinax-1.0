'use client'

import { useState } from 'react'
import { BaziForm } from '@/components/BaziForm'
import { BaziResults } from '@/components/BaziResults'
import type { BaziResult } from '@/lib/core/bazi'
import { Sparkles, Lock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const CALCULATOR_PASSWORD = 'numinax2299*'

export default function CalculatorPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [baziData, setBaziData] = useState<BaziResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === CALCULATOR_PASSWORD) {
      setIsAuthenticated(true)
      setPasswordError('')
    } else {
      setPasswordError('Incorrect password')
    }
  }

  if (!isAuthenticated) {
    return (
      <div className='relative min-h-screen py-8 px-6 overflow-hidden flex items-center justify-center'>
        <div className='max-w-md w-full relative z-10'>
          <div className='text-center mb-8'>
            <Lock className='h-16 w-16 mx-auto mb-4 text-[#22d3ee]' />
            <h1 className='text-3xl font-bold mb-2 text-foreground'>Protected Access</h1>
            <p className='text-muted-foreground'>Enter password to access the calculator</p>
          </div>
          
          <form onSubmit={handlePasswordSubmit} className='space-y-4'>
            <div>
              <Input
                type='password'
                placeholder='Enter password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className='w-full'
              />
              {passwordError && (
                <p className='text-sm text-destructive mt-2'>{passwordError}</p>
              )}
            </div>
            <Button type='submit' className='w-full'>
              Access Calculator
            </Button>
          </form>
        </div>
      </div>
    )
  }

  const handleCalculate = async (formData: {
    name: string
    birthDate: string
    birthTime: string
    placeOfBirth: string
    isDST?: boolean
  }) => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/bazi/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to calculate BaZi')
      }

      const data = await response.json()
      setBaziData(data.result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setBaziData(null)
    setError('')
  }

  return (
    <div className='relative min-h-screen py-8 px-6 overflow-hidden'>
      <div className='max-w-6xl mx-auto relative z-10'>
        <div className='text-center mb-12'>
          <Badge 
            variant="outline" 
            className='mb-6 px-4 py-2 text-sm border-[#22d3ee]/30 bg-[#22d3ee]/5 text-[#22d3ee] hover:bg-[#22d3ee]/10 transition-colors inline-flex items-center gap-2'
          >
            <Sparkles className='h-4 w-4' />
            BaZi Calculator
          </Badge>
          <h1 className='text-5xl md:text-6xl font-["Playfair_Display"] font-bold mb-6 bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
            Calculate Your Four Pillars
          </h1>
          <p className='text-lg md:text-xl text-foreground/70 max-w-2xl mx-auto'>
            Enter your birth details to discover your BaZi chart and ECM constitution type
          </p>
        </div>

        {error && (
          <div className='mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive backdrop-blur-md'>
            <p className='font-semibold'>Error</p>
            <p>{error}</p>
          </div>
        )}

        <div>
          {!baziData ? (
            <BaziForm onCalculate={handleCalculate} loading={loading} />
          ) : (
            <BaziResults baziData={baziData} onReset={handleReset} />
          )}
        </div>
      </div>
    </div>
  )
}
