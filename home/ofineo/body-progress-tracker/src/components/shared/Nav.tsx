'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/check-in', label: 'Check-In' },
  { href: '/training', label: 'Training' },
  { href: '/history', label: 'History' },
  { href: '/settings', label: 'Settings' },
  { href: '/export', label: 'Export' },
]

export default function Nav() {
  const pathname = usePathname()
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
      <nav className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <span className="font-bold text-green-700 text-lg whitespace-nowrap">💪 Tracker</span>
        <ul className="flex gap-1 overflow-x-auto">
          {links.map(l => (
            <li key={l.href}>
              <Link href={l.href} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                pathname === l.href ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:bg-gray-100'
              }`}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
