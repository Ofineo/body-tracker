import type { Metadata, Viewport } from 'next'
import './globals.css'
import Nav from '@/components/shared/Nav'
import AppShell from '@/components/shared/AppShell'
import InstallBanner from '@/components/shared/InstallBanner'
export const metadata: Metadata = { title: 'Body Progress Tracker', description: 'Personal body composition and training tracker', manifest: '/manifest.json' }
export const viewport: Viewport = { themeColor: '#16a34a', width: 'device-width', initialScale: 1 }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body className="min-h-screen flex flex-col">
      <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js')}` }} />
      <Nav />
      <InstallBanner />
      <AppShell>
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">{children}</main>
      </AppShell>
      <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-100">
        Estimates for personal tracking only. Not medical advice. Scale BF% has higher day-to-day variability than skinfold. Trends over 4+ weeks matter more than single readings. Both methods carry ±3–5% error.
      </footer>
    </body></html>
  )
}
