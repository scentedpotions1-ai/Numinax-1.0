import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/Navbar'
import { NavbarSpacer } from '@/components/NavbarSpacer'
import { SyncFreeResult } from '@/components/SyncFreeResult'
import { QueryProvider } from '@/providers/QueryProvider'
import { ThemeProvider } from '@/providers/ThemeProvider'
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
    icon: [
      {
        url: '/LOGO.png',
        type: 'image/png',
      },
    ],
    apple: '/LOGO.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='en' suppressHydrationWarning className={`${playfair.variable} ${inter.variable}`}>
      <body className='min-h-screen bg-[var(--dashboard-bg)] text-foreground font-inter overflow-x-hidden relative'>
        <ThemeProvider defaultTheme="dark" storageKey="numinax-theme">
          <SyncFreeResult />
          <QueryProvider>
            <Navbar />
            {/* Spacer to cover gap below fixed navbar */}
            <NavbarSpacer />
            <main className='relative z-10'>
              {children}
            </main>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
