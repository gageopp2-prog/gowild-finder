'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Internal/dev tools (Admin, API Test) are hidden from the public nav in
// production builds — friends & family only see the traveler-facing pages.
const isDev = process.env.NODE_ENV === 'development';

const LINKS = [
  { href: '/',          label: 'Search' },
  { href: '/blackouts', label: 'Blackouts' },
  { href: '/saved',     label: 'Saved' },
  ...(isDev ? [
    { href: '/admin',    label: 'Admin' },
    { href: '/api-test', label: 'API Test' },
  ] : []),
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="bg-white border-b border-[#D9DEDC] sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 bg-[#0F6744] rounded flex items-center justify-center">
            <span className="text-white text-xs font-black leading-none">GW</span>
          </div>
          <div className="leading-none">
            <span className="text-[#1F2933] font-bold text-base tracking-tight">GoWild Finder</span>
            <span className="hidden sm:block text-[#6B7280] text-[10px] -mt-0.5">Frontier route tool</span>
          </div>
        </Link>

        <nav className="flex items-center gap-1">
          {LINKS.map(link => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#0F6744] bg-[#E8F3EE]'
                    : 'text-[#6B7280] hover:text-[#1F2933] hover:bg-gray-50'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
