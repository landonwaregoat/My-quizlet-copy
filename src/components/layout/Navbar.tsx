'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export function Navbar() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-indigo-600 tracking-tight">
          Flashcard
        </Link>
        <Link href="/sets/new">
          <Button size="sm">+ New Set</Button>
        </Link>
      </div>
    </header>
  );
}
