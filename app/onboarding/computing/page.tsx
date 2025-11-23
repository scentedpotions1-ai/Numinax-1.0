'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { calculateBazi } from '@/lib/core/bazi'
import { determineECMType } from '@/lib/ecmType'

const loadingMessages = [
  'Calculating elemental ratios…',
  'Mapping constitutional affinities…',
  'Analyzing therapeutic pathways…',
  'Identifying dietary responses…',
  'Computing metabolic signatures…',
  'Complete.',
]

export default function ComputingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    const processCalculation = async () => {
      try {
        console.log('=== ECM CALCULATION START ===')
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
          console.log('❌ No user found, redirecting to login')
          router.push('/login')
          return
        }
        console.log('✓ User authenticated:', user.email)

        // Fetch birth data
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('birth_date, birth_time, birth_location')
          .eq('id', user.id)
          .single()

        if (profileError) {
          console.error('❌ Profile fetch error:', profileError)
          throw profileError
        }
        console.log('✓ Birth data retrieved:', profile)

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
        const birthDate = profile.birth_date // YYYY-MM-DD format
        const birthTime = profile.birth_time || '12:00' // HH:MM format
        console.log('🔮 Calculating BaZi with:', { birthDate, birthTime, location: profile.birth_location })
        
        const baziResult = await calculateBazi(
          user.email || 'User',
          birthDate,
          birthTime,
          profile.birth_location || 'New York, USA',
          null
        )
        console.log('✓ BaZi calculation complete:', baziResult)
        
        // Map BaziResult to ECMChart format
        const ecmChart = {
          stems: [
            { element: baziResult.chart.year.stem.element, pillar: 'Year', character: baziResult.chart.year.stem.chinese, english: baziResult.chart.year.stem.english },
            { element: baziResult.chart.month.stem.element, pillar: 'Month', character: baziResult.chart.month.stem.chinese, english: baziResult.chart.month.stem.english },
            { element: baziResult.chart.day.stem.element, pillar: 'Day', character: baziResult.chart.day.stem.chinese, english: baziResult.chart.day.stem.english },
            { element: baziResult.chart.hour.stem.element, pillar: 'Hour', character: baziResult.chart.hour.stem.chinese, english: baziResult.chart.hour.stem.english },
          ],
          branches: [
            { element: baziResult.chart.year.branch.element, pillar: 'Year', character: baziResult.chart.year.branch.chinese, english: baziResult.chart.year.branch.english, animal: baziResult.chart.year.branch.animal },
            { element: baziResult.chart.month.branch.element, pillar: 'Month', character: baziResult.chart.month.branch.chinese, english: baziResult.chart.month.branch.english, animal: baziResult.chart.month.branch.animal },
            { element: baziResult.chart.day.branch.element, pillar: 'Day', character: baziResult.chart.day.branch.chinese, english: baziResult.chart.day.branch.english, animal: baziResult.chart.day.branch.animal },
            { element: baziResult.chart.hour.branch.element, pillar: 'Hour', character: baziResult.chart.hour.branch.chinese, english: baziResult.chart.hour.branch.english, animal: baziResult.chart.hour.branch.animal },
          ],
        }
        console.log('✓ ECM Chart formatted:', ecmChart)
        
        console.log('🧬 Determining ECM type...')
        const ecmResult = determineECMType(ecmChart)
        console.log('✓ ECM Result:', ecmResult)
        console.log('✓ ECM Type:', ecmResult.type)

        // Store results
        console.log('💾 Storing results in database...')
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            bazi_result: baziResult,
            ecm_result: ecmResult,
            onboarding_completed: true,
          })
          .eq('id', user.id)

        if (updateError) {
          console.error('❌ Database update error:', updateError)
          throw updateError
        }
        console.log('✓ Results saved successfully')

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
        alert('Failed to calculate genotype. Please try again.')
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
          {loadingMessages.map((_, i) => (
            <div
              key={i}
              className={`h-2 w-2 rounded-full transition-all duration-500 ${
                i === messageIndex
                  ? 'bg-cyan-400 w-8'
                  : i < messageIndex
                  ? 'bg-purple-500'
                  : 'bg-gray-700'
              }`}
            />
          ))}
        </div>
      </div>

      <style jsx global>{`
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
