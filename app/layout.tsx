import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/Navbar'
import { StarField } from '@/components/StarField'
import { AnimatedBackground } from '@/components/AnimatedBackground'
import { QueryProvider } from '@/providers/QueryProvider'
import { Playfair_Display, Inter } from 'next/font/google'

const playfair = Playfair_Display({ 
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Numinax - Unlocking the Mysteries of the Universe',
  description: 'Where Stars Become Biology. Discover your cosmic blueprint through BaZi and Eight Constitution Medicine.',
  icons: {
    icon: '/favicon.ico',
    apple: '/LOGO.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='en' className={`${playfair.variable} ${inter.variable}`}>
      <body className='min-h-screen bg-[#000000] text-foreground font-inter overflow-x-hidden relative'>
        <QueryProvider>
          {/* Animated nebula backgrounds - layer 1 */}
          <AnimatedBackground />
          {/* Dark overlay for deeper contrast - layer 2 */}
          <div className="fixed inset-0 z-[1] bg-gradient-to-br from-[#000000]/60 via-[#0B0E1A]/50 to-[#000000]/60" />
          {/* StarField animation - layer 3 */}
          <div className="fixed inset-0 z-[2]">
            <StarField />
          </div>
          <Navbar />
          <main className='relative z-10 pt-24'>
            {children}
          </main>
        </QueryProvider>
      </body>
    </html>
  )
}
