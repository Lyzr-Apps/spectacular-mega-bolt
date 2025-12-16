import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Lyzr Credit Calculator',
  description: 'Calculate AI agent infrastructure costs based on your use case',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}): JSX.Element {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className="bg-slate-900 text-slate-100">
        {children}
      </body>
    </html>
  )
}
