'use client';

import Link from 'next/link';
import { useStudySets } from '@/hooks/useStudySets';
import { Button } from '@/components/ui/Button';
import { StudySet, SetProgress } from '@/types';

function masteryPct(set: StudySet, prog: SetProgress | undefined): number | null {
  if (!prog) return null;
  let correct = 0;
  let total = 0;
  for (const card of set.cards) {
    const cp = prog.cards[card.id];
    if (cp) {
      correct += cp.correct;
      total += cp.correct + cp.incorrect;
    }
  }
  if (total === 0) return null;
  return Math.round((correct / total) * 100);
}

function SetCard({ set, prog }: { set: StudySet; prog: SetProgress | undefined }) {
  const pct = masteryPct(set, prog);
  return (
    <Link href={`/sets/${set.id}`} className="block">
      <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h2 className="text-base font-semibold text-gray-900 truncate">{set.title}</h2>
          {pct !== null && (
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${pct >= 80 ? 'bg-green-100 text-green-700' : pct >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
              {pct}% mastered
            </span>
          )}
        </div>
        {set.description && (
          <p className="text-sm text-gray-500 line-clamp-2 mb-3">{set.description}</p>
        )}
        <p className="text-xs text-gray-400">{set.cards.length} {set.cards.length === 1 ? 'term' : 'terms'}</p>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const { sets, progress } = useStudySets();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Your Study Sets</h1>
        <Link href="/sets/new">
          <Button>+ Create Set</Button>
        </Link>
      </div>

      {sets.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-4xl mb-4">📚</p>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No study sets yet</h2>
          <p className="text-gray-500 mb-6">Create your first set to start studying.</p>
          <Link href="/sets/new">
            <Button size="lg">Create your first set</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sets.map((set) => (
            <SetCard key={set.id} set={set} prog={progress[set.id]} />
          ))}
        </div>
      )}
    </div>
  );
}
