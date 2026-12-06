import type { Metadata } from 'next'
import { SeasonalAnimation } from '@/components/SeasonalAnimation'

export const metadata: Metadata = {
  title: 'Login',
  robots: {
    index: false,
    follow: false,
  },
}

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <SeasonalAnimation />
      {children}
    </>
  )
}
