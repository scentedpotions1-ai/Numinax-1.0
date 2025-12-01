'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sparkles } from 'lucide-react'

interface BaziFormProps {
  onCalculate: (formData: {
    name: string
    birthDate: string
    birthTime: string
    placeOfBirth: string
    isDST?: boolean
  }) => void
  loading?: boolean
}

const TEST_USERS = [
  {
    name: 'Aslan Lodmell',
    birthDate: '2008-04-26',
    birthTime: '19:00',
    placeOfBirth: 'Miami, Florida, USA',
  },
  {
    name: 'Doug Lodmell',
    birthDate: '1968-08-07',
    birthTime: '18:30',
    placeOfBirth: 'Geneva, Switzerland',
  },
  {
    name: 'Elaine Black',
    birthDate: '1947-08-05',
    birthTime: '01:00',
    placeOfBirth: 'Richmond, Virginia, USA',
  },
  {
    name: 'Estee Bas',
    birthDate: '1962-08-08',
    birthTime: '10:28',
    placeOfBirth: 'Colón, Panama',
  },
  {
    name: 'Imani',
    birthDate: '2000-01-07',
    birthTime: '18:37',
    placeOfBirth: 'Paris, France',
  },
  {
    name: 'Janisha',
    birthDate: '1983-03-30',
    birthTime: '12:05',
    placeOfBirth: 'Panama City, Panama',
  },
  {
    name: 'Jelani',
    birthDate: '1963-08-12',
    birthTime: '06:00',
    placeOfBirth: 'New York City, New York, USA',
  },
  {
    name: 'John Maybin',
    birthDate: '1978-09-12',
    birthTime: '10:00',
    placeOfBirth: 'Caracas, Venezuela',
  },
  {
    name: 'Kritika Kumar',
    birthDate: '1992-06-29',
    birthTime: '13:00',
    placeOfBirth: 'Gurugram, India',
  },
  {
    name: 'Mara Lodmell',
    birthDate: '1974-10-03',
    birthTime: '06:45',
    placeOfBirth: 'Dakar, Senegal',
  },
  {
    name: 'Nana Gyepi',
    birthDate: '1955-01-25',
    birthTime: '12:00',
    placeOfBirth: 'Tema, Ghana',
  },
  {
    name: 'Reness',
    birthDate: '2006-02-07',
    birthTime: '03:30',
    placeOfBirth: 'Miami, Florida, USA',
  },
  {
    name: 'Tanisha N',
    birthDate: '1983-03-30',
    birthTime: '11:45',
    placeOfBirth: 'Panama, Republic of Panama',
  },
]

export function BaziForm({ onCalculate, loading = false }: BaziFormProps) {
  const [name, setName] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [birthTime, setBirthTime] = useState('')
  const [placeOfBirth, setPlaceOfBirth] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onCalculate({ name, birthDate, birthTime, placeOfBirth })
  }

  const loadTestUser = (index: number) => {
    const user = TEST_USERS[index]
    setName(user.name)
    setBirthDate(user.birthDate)
    setBirthTime(user.birthTime)
    setPlaceOfBirth(user.placeOfBirth)
  }

  return (
    <Card className='bg-card/40 backdrop-blur-md border-border'>
      <CardHeader>
        <div className='flex items-center gap-2 mb-2'>
          <div className='p-2 rounded-lg bg-[#9F7AEA]/20'>
            <Sparkles className='h-5 w-5 text-[#9F7AEA]' />
          </div>
          <CardTitle className='text-2xl text-foreground'>Birth Information</CardTitle>
        </div>
        <CardDescription className='text-base text-muted-foreground'>
          Enter your birth details to calculate your Four Pillars and ECM constitution
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='mb-6 p-4 bg-[#9F7AEA]/10 rounded-xl border border-[#9F7AEA]/30'>
          <p className='text-sm font-semibold text-foreground mb-3 flex items-center gap-2'>
            <Sparkles className='h-4 w-4 text-[#9F7AEA]' />
            Quick test with sample data:
          </p>
          <div className='flex flex-wrap gap-2'>
            {TEST_USERS.map((user, index) => (
              <Button
                key={index}
                type='button'
                variant='outline'
                size='sm'
                onClick={() => loadTestUser(index)}
                className='border-[#9F7AEA]/30 text-[#9F7AEA] hover:bg-[#9F7AEA]/20'
              >
                {user.name}
              </Button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className='space-y-6'>
          <div className='space-y-2'>
            <Label htmlFor='name' className='text-base text-foreground'>Full Name</Label>
            <Input
              id='name'
              type='text'
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='John Doe'
              className='h-11 text-base'
              required
            />
          </div>

          <div className='grid md:grid-cols-2 gap-6'>
            <div className='space-y-2'>
              <Label htmlFor='birthDate' className='text-base text-foreground'>Date of Birth</Label>
              <Input
                id='birthDate'
                type='date'
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className='h-11 text-base'
                required
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='birthTime' className='text-base text-foreground'>Time of Birth</Label>
              <Input
                id='birthTime'
                type='time'
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className='h-11 text-base'
                required
              />
              <p className='text-xs text-muted-foreground'>
                24-hour format (local time)
              </p>
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='placeOfBirth' className='text-base text-foreground'>Place of Birth</Label>
            <Input
              id='placeOfBirth'
              type='text'
              value={placeOfBirth}
              onChange={(e) => setPlaceOfBirth(e.target.value)}
              placeholder='City, Country (e.g., New York or Mumbai, India)'
              className='h-11 text-base'
              required
            />
            <p className='text-sm text-foreground/80 bg-[#22d3ee]/10 p-3 rounded-md border border-[#22d3ee]/30'>
              💡 Enter your birth location. We'll automatically detect the timezone and handle DST.
            </p>
          </div>

          <Button 
            type='submit' 
            className='w-full h-12 text-lg bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90 shadow-lg hover:shadow-xl transition-all' 
            size='lg' 
            disabled={loading}
          >
            {loading ? (
              <>
                <Sparkles className='mr-2 h-5 w-5 animate-spin' />
                Calculating...
              </>
            ) : (
              <>
                <Sparkles className='mr-2 h-5 w-5' />
                Calculate BaZi Chart
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
