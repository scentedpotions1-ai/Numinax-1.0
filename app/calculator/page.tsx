'use client'

import { useState } from 'react'
import { BaziForm } from '@/components/BaziForm'
import { BaziResults } from '@/components/BaziResults'
import type { BaziResult } from '@/lib/core/bazi'
import { Sparkles } from 'lucide-react'

export default function CalculatorPage() {
  const [baziData, setBaziData] = useState<BaziResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-6xl mx-auto'>
        <div className='text-center mb-12 animate-fade-in'>
          <div className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-200 text-purple-700 text-sm font-medium shadow-sm mb-6'>
            <Sparkles className='h-4 w-4' />
            BaZi Calculator
          </div>
          <h1 className='text-4xl md:text-5xl font-bold mb-4 gradient-text'>
            Calculate Your Four Pillars
          </h1>
          <p className='text-lg md:text-xl text-gray-600 max-w-2xl mx-auto'>
            Enter your birth details to discover your BaZi chart and ECM constitution type
          </p>
        </div>

        {error && (
          <div className='mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl text-red-700 animate-fade-in shadow-sm'>
            <p className='font-semibold'>Error</p>
            <p>{error}</p>
          </div>
        )}

        <div className='animate-slide-up'>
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
