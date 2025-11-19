import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/Navbar'
import { StarField } from '@/components/StarField'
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
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang='en' className={`${playfair.variable} ${inter.variable}`}>
      <body className='min-h-screen bg-gradient-to-br from-[#0B0E1A] via-[#1E2133] to-[#0B0E1A] text-foreground font-inter overflow-x-hidden'>
        <StarField />
        <Navbar />
        <main className='relative pt-24'>
          {children}
        </main>
      </body>
    </html>
  )
}
