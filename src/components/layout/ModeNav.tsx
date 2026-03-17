'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface ModeNavProps {
  setId: string;
}

const modes = [
  { label: 'Cards', href: '' },
  { label: 'Study', href: '/study' },
  { label: 'Quiz', href: '/quiz' },
  { label: 'Match', href: '/match' },
];

export function ModeNav({ setId }: ModeNavProps) {
  const pathname = usePathname();
  const base = `/sets/${setId}`;

  return (
    <div className="flex gap-1 border-b border-gray-200 mb-6">
      {modes.map(({ label, href }) => {
        const fullHref = `${base}${href}`;
        const isActive = pathname === fullHref;
        return (
          <Link
            key={label}
            href={fullHref}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              isActive
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
