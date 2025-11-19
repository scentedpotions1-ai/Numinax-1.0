import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'Numinax - BaZi & ECM Health Calculator',
  description: 'Discover your Eight Constitution Medicine type through precise BaZi Four Pillars analysis',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang='en'>
      <body className='min-h-screen bg-gray-50'>
        <Navbar />
        {children}
      </body>
    </html>
  )
}
