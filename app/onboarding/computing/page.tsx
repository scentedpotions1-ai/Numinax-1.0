'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { calculateBazi } from '@/lib/core/bazi'

const loadingMessages = [
  'Mapping patterns…',
  '',
  'This takes a moment.',
]

export default function ComputingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    const processCalculation = async () => {
      try {
        console.log('=== ECM CALCULATION START ===')
        
        // Fetch birth data from sessionStorage (saved during onboarding)
        const birthDataStr = sessionStorage.getItem('onboarding_birth_data')
        if (!birthDataStr) {
          console.log('❌ No birth data found in session, redirecting to birth-data page')
          router.push('/onboarding/birth-data')
          return
        }

        const birthData = JSON.parse(birthDataStr)
        console.log('✓ Birth data retrieved from session:', birthData)

        // Check if user is authenticated
        let { data: { user } } = await supabase.auth.getUser()
        
        // If not authenticated, create anonymous session
        if (!user) {
          console.log('⚠️ No user found, creating anonymous account...')
          // For now, just proceed without user - we'll store in session
          // In production, you'd create a temporary account here
        }
        
        if (user) {
          console.log('✓ User authenticated:', user.email)
        }

        // Animate through loading messages
        let currentIndex = 0
        const messageInterval = setInterval(() => {
          currentIndex++
          setMessageIndex(currentIndex)
          
          if (currentIndex >= loadingMessages.length - 1) {
            clearInterval(messageInterval)
          }
        }, 3500) // 3.5 seconds per message

        // Calculate BaZi and ECM
        const birthDate = birthData.date // YYYY-MM-DD format
        const birthTime = birthData.timeUnknown ? '12:00' : (birthData.time || '12:00') // HH:MM format
        console.log('🔮 Calculating BaZi with:', { birthDate, birthTime, location: birthData.location })
        
        const baziResult = await calculateBazi(
          user?.email || 'Guest',
          birthDate,
          birthTime,
          birthData.location || 'New York, USA',
          null
        )
        console.log('✓ BaZi calculation complete:', baziResult)
        
        // ECM Lookup Table Analysis
        console.log('🧬 Running ECM Lookup Table analysis...')
        const { analyzeWithECMLookup } = await import('@/lib/ecmLookupAdapter')
        const ecmResult = analyzeWithECMLookup(baziResult)
        console.log('✓ ECM Lookup Result:', ecmResult)
        
        if (!ecmResult) {
          console.error('❌ ECM lookup failed - no result returned')
          throw new Error('ECM lookup failed')
        }
        
        console.log('✓ Constitution:', ecmResult.ecmType)

        // Store results in sessionStorage for free users, database for authenticated
        if (user) {
          console.log('💾 Storing results in database...')
          
          // Get user's profile for full name
          const { data: profileData } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', user.id)
            .single()
          
          const userName = profileData?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
          console.log('✓ User name:', userName)
          
          // 1. Create subject record with birth data and link to user profile
          const { data: clientData, error: clientError } = await supabase
            .from('subjects')
            .insert({
              owner_profile_id: user.id,
              created_by: user.id,
              full_name: userName,
              birth_date: birthDate,
              birth_time: birthTime,
              birth_place: birthData.location || 'New York, USA',
              is_active: true,
            })
            .select()
            .single()

          if (clientError) {
            console.error('❌ Client creation error:', clientError)
            console.error('❌ Error code:', clientError.code)
            console.error('❌ Error message:', clientError.message)
            throw clientError
          }
          console.log('✓ Subject record created:', clientData.id)

          // 2. Create constitutional chart with full analysis
          const chartData = {
            bazi: baziResult,
            ecm: {
              type: ecmResult.ecmType,
              dominantElement: ecmResult.dominantElement,
              dominanceMode: ecmResult.dominanceMode,
              basePolarity: ecmResult.basePolarity,
              finalPolarity: ecmResult.finalPolarity,
              mainHiddenStem: ecmResult.mainHiddenStem,
              mainHiddenElement: ecmResult.mainHiddenElement,
              dayStemChar: ecmResult.dayStemChar,
              dayBranchChar: ecmResult.dayBranchChar,
              dayStemElement: ecmResult.dayStemElement,
              dayBranchElement: ecmResult.dayBranchElement,
            },
          }

          const { data: chartRecord, error: chartError } = await supabase
            .from('constitutional_charts')
            .insert({
              subject_id: clientData.id,
              created_by: user.id,
              genotype_id: ecmResult.ecmType,
              chart_data: chartData,
              version: '1.0',
            })
            .select()
            .single()

          if (chartError) {
            console.error('❌ Chart creation error:', chartError)
            console.error('❌ Error code:', chartError.code)
            console.error('❌ Error message:', chartError.message)
            throw chartError
          }
          console.log('✓ Constitutional chart created:', chartRecord.id)
          console.log('✓ ECM type auto-updated in subject record via trigger')
        } else {
          // Store results in sessionStorage for free/anonymous users
          console.log('💾 Storing results in sessionStorage for free preview...')
          sessionStorage.setItem('free_ecm_result', JSON.stringify({
            ecmType: ecmResult.ecmType,
            dominantElement: ecmResult.dominantElement,
            birthData: birthData
          }))
        }

        // Clear birth data from session storage
        sessionStorage.removeItem('onboarding_birth_data')
        console.log('✓ Birth data cleared')

        // Wait for animation to complete
        console.log('⏳ Waiting for animation to complete...')
        setTimeout(() => {
          clearInterval(messageInterval)
          console.log('✓ Redirecting to reveal page')
          router.push('/onboarding/reveal')
        }, loadingMessages.length * 3500)

      } catch (error) {
        console.error('❌ ERROR PROCESSING CALCULATION:', error)
        console.error('Error details:', JSON.stringify(error, null, 2))
        
        // Show specific error message
        let errorMessage = 'Failed to calculate genotype. Please try again.';
        if (error && typeof error === 'object') {
          const err = error as any;
          if (err.code === 'PGRST204') {
            errorMessage = 'Database configuration error. Please contact support.';
          } else if (err.message) {
            errorMessage = `Error: ${err.message}`;
          }
        }
        
        alert(errorMessage)
        router.push('/onboarding/birth-data')
      }
    }

    processCalculation()
  }, [router, supabase])

  return (
    <div className='relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden'>
      {/* Background */}
      <div className='absolute inset-0 bg-gradient-to-br from-[#0A0118] via-[#1a0b2e] to-[#0A0118]' />
      
      {/* Animated Loader */}
      <div className='relative z-10 mb-12'>
        <div className='loader'>
          <svg id='pegtopone' xmlns='http://www.w3.org/2000/svg' xmlnsXlink='http://www.w3.org/1999/xlink' viewBox='0 0 100 100'>
            <defs>
              <filter id='shine'>
                <feGaussianBlur stdDeviation={3} />
              </filter>
              <mask id='mask'>
                <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='white' />
              </mask>
              <radialGradient id='gradient-1' cx={50} cy={66} fx={50} fy={66} r={30} gradientTransform='translate(0 35) scale(1 0.5)' gradientUnits='userSpaceOnUse'>
                <stop offset='0%' stopColor='black' stopOpacity='0.3' />
                <stop offset='50%' stopColor='black' stopOpacity='0.1' />
                <stop offset='100%' stopColor='black' stopOpacity={0} />
              </radialGradient>
              <radialGradient id='gradient-2' cx={55} cy={20} fx={55} fy={20} r={30} gradientUnits='userSpaceOnUse'>
                <stop offset='0%' stopColor='white' stopOpacity='0.3' />
                <stop offset='50%' stopColor='white' stopOpacity='0.1' />
                <stop offset='100%' stopColor='white' stopOpacity={0} />
              </radialGradient>
              <radialGradient id='gradient-3' cx={85} cy={50} fx={85} fy={50} xlinkHref='#gradient-2' />
              <radialGradient id='gradient-4' cx={50} cy={58} fx={50} fy={58} r={60} gradientTransform='translate(0 47) scale(1 0.2)' xlinkHref='#gradient-3' />
              <linearGradient id='gradient-5' x1={50} y1={90} x2={50} y2={10} gradientUnits='userSpaceOnUse'>
                <stop offset='0%' stopColor='black' stopOpacity='0.2' />
                <stop offset='40%' stopColor='black' stopOpacity={0} />
              </linearGradient>
            </defs>
            <g>
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='currentColor' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-1)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='none' stroke='white' opacity='0.3' strokeWidth={3} filter='url(#shine)' mask='url(#mask)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-2)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-3)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-4)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-5)' />
            </g>
          </svg>
          <svg id='pegtoptwo' xmlns='http://www.w3.org/2000/svg' xmlnsXlink='http://www.w3.org/1999/xlink' viewBox='0 0 100 100'>
            <defs>
              <filter id='shine2'>
                <feGaussianBlur stdDeviation={3} />
              </filter>
              <mask id='mask2'>
                <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='white' />
              </mask>
            </defs>
            <g>
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='currentColor' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-1)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='none' stroke='white' opacity='0.3' strokeWidth={3} filter='url(#shine2)' mask='url(#mask2)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-2)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-3)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-4)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-5)' />
            </g>
          </svg>
          <svg id='pegtopthree' xmlns='http://www.w3.org/2000/svg' xmlnsXlink='http://www.w3.org/1999/xlink' viewBox='0 0 100 100'>
            <defs>
              <filter id='shine3'>
                <feGaussianBlur stdDeviation={3} />
              </filter>
              <mask id='mask3'>
                <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='white' />
              </mask>
            </defs>
            <g>
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='currentColor' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-1)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='none' stroke='white' opacity='0.3' strokeWidth={3} filter='url(#shine3)' mask='url(#mask3)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-2)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-3)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-4)' />
              <path d='M63,37c-6.7-4-4-27-13-27s-6.3,23-13,27-27,4-27,13,20.3,9,27,13,4,27,13,27,6.3-23,13-27,27-4,27-13-20.3-9-27-13Z' fill='url(#gradient-5)' />
            </g>
          </svg>
        </div>
      </div>

      {/* Loading Message */}
      <div className='relative z-10 text-center space-y-4'>
        <p className='text-2xl text-cyan-300 font-light tracking-wide animate-fade-in'>
          {loadingMessages[messageIndex]}
        </p>
        
        {/* Progress dots */}
        <div className='flex justify-center space-x-2 mt-8'>
          {loadingMessages.map((message, i) => {
            let dotClasses = 'bg-gray-700'
            if (i === messageIndex) {
              dotClasses = 'bg-cyan-400 w-8'
            } else if (i < messageIndex) {
              dotClasses = 'bg-purple-500'
            }
            
            return (
              <div
                key={`dot-${message.substring(0, 10)}`}
                className={`h-2 w-2 rounded-full transition-all duration-500 ${dotClasses}`}
              />
            )
          })}
        </div>
      </div>

      <style>{`
        .loader {
          --fill-color: #9F7AEA;
          --shine-color: #9F7AEA33;
          transform: scale(1.5);
          width: 100px;
          height: auto;
          position: relative;
          filter: drop-shadow(0 0 20px var(--shine-color));
        }

        .loader #pegtopone {
          position: absolute;
          animation: flowe-one 1s linear infinite;
        }

        .loader #pegtoptwo {
          position: absolute;
          opacity: 0;
          transform: scale(0) translateY(-200px) translateX(-100px);
          animation: flowe-two 1s linear infinite;
          animation-delay: 0.3s;
        }

        .loader #pegtopthree {
          position: absolute;
          opacity: 0;
          transform: scale(0) translateY(-200px) translateX(100px);
          animation: flowe-three 1s linear infinite;
          animation-delay: 0.6s;
        }

        .loader svg g path:first-child {
          fill: var(--fill-color);
        }

        @keyframes flowe-one {
          0% {
            transform: scale(0.5) translateY(-200px);
            opacity: 0;
          }
          25% {
            transform: scale(0.75) translateY(-100px);
            opacity: 1;
          }
          50% {
            transform: scale(1) translateY(0px);
            opacity: 1;
          }
          75% {
            transform: scale(0.5) translateY(50px);
            opacity: 1;
          }
          100% {
            transform: scale(0) translateY(100px);
            opacity: 0;
          }
        }

        @keyframes flowe-two {
          0% {
            transform: scale(0.5) rotateZ(-10deg) translateY(-200px) translateX(-100px);
            opacity: 0;
          }
          25% {
            transform: scale(1) rotateZ(-5deg) translateY(-100px) translateX(-50px);
            opacity: 1;
          }
          50% {
            transform: scale(1) rotateZ(0deg) translateY(0px) translateX(-25px);
            opacity: 1;
          }
          75% {
            transform: scale(0.5) rotateZ(5deg) translateY(50px) translateX(0px);
            opacity: 1;
          }
          100% {
            transform: scale(0) rotateZ(10deg) translateY(100px) translateX(25px);
            opacity: 0;
          }
        }

        @keyframes flowe-three {
          0% {
            transform: scale(0.5) rotateZ(10deg) translateY(-200px) translateX(100px);
            opacity: 0;
          }
          25% {
            transform: scale(1) rotateZ(5deg) translateY(-100px) translateX(50px);
            opacity: 1;
          }
          50% {
            transform: scale(1) rotateZ(0deg) translateY(0px) translateX(25px);
            opacity: 1;
          }
          75% {
            transform: scale(0.5) rotateZ(-5deg) translateY(50px) translateX(0px);
            opacity: 1;
          }
          100% {
            transform: scale(0) rotateZ(-10deg) translateY(100px) translateX(-25px);
            opacity: 0;
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  )
}
