'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useStudySets } from '@/hooks/useStudySets';
import { useMatchSession } from '@/hooks/useMatchSession';
import { ModeNav } from '@/components/layout/ModeNav';
import { Button } from '@/components/ui/Button';
import { MatchTile } from '@/types';

function Tile({ tile, onClick }: { tile: MatchTile; onClick: () => void }) {
  const baseClass = 'rounded-xl border-2 px-4 py-3 text-sm font-medium cursor-pointer transition-all text-center min-h-[70px] flex items-center justify-center';
  let stateClass = '';
  let animClass = '';

  switch (tile.status) {
    case 'idle':
      stateClass = 'bg-white border-gray-200 text-gray-800 hover:border-indigo-400 hover:bg-indigo-50 hover:shadow-md';
      break;
    case 'selected':
      stateClass = 'bg-indigo-100 border-indigo-500 text-indigo-800 shadow-md';
      break;
    case 'matched':
      stateClass = 'bg-green-50 border-green-400 text-green-800 opacity-70 cursor-default';
      break;
    case 'error':
      stateClass = 'bg-red-50 border-red-400 text-red-800';
      animClass = 'tile-error';
      break;
  }

  return (
    <div
      onClick={tile.status !== 'matched' ? onClick : undefined}
      className={`${baseClass} ${stateClass} ${animClass}`}
    >
      <span>{tile.content}</span>
      {tile.type === 'term' && (
        <span className="ml-2 text-xs opacity-50 shrink-0">(term)</span>
      )}
    </div>
  );
}

export default function MatchPage() {
  const { setId } = useParams<{ setId: string }>();
  const { sets } = useStudySets();
  const set = sets.find((s) => s.id === setId);

  const { tiles, mistakes, finished, elapsed, selectTile, restart } = useMatchSession(set?.cards ?? []);

  if (!set) {
    return (
      <div className="text-center py-24">
        <p className="text-gray-500 mb-4">Set not found.</p>
        <Link href="/"><Button variant="secondary">Go home</Button></Link>
      </div>
    );
  }

  if (set.cards.length < 2) {
    return (
      <div>
        <ModeNav setId={setId} />
        <div className="text-center py-24">
          <p className="text-3xl mb-4">🎴</p>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Not enough cards</h2>
          <p className="text-gray-500 mb-6">Match mode requires at least 2 cards.</p>
          <Link href={`/sets/${setId}`}><Button variant="secondary">Add Cards</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ModeNav setId={setId} />

      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Match Mode</h2>
            <p className="text-sm text-gray-500">Click a term, then click its matching definition</p>
          </div>
          <div className="flex items-center gap-4">
            {mistakes > 0 && (
              <p className="text-sm text-red-500">{mistakes} mistake{mistakes !== 1 ? 's' : ''}</p>
            )}
            <Button size="sm" variant="ghost" onClick={restart}>Restart</Button>
          </div>
        </div>

        {/* Finished overlay */}
        {finished && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center mb-6">
            <p className="text-4xl mb-3">🎉</p>
            <h3 className="text-xl font-bold text-gray-900 mb-1">All matched!</h3>
            <p className="text-gray-500 mb-1">
              Time: <span className="font-semibold text-gray-700">{elapsed}s</span>
            </p>
            {mistakes > 0 && (
              <p className="text-gray-500 mb-4">
                Mistakes: <span className="font-semibold text-red-600">{mistakes}</span>
              </p>
            )}
            <Button onClick={restart}>Play Again</Button>
          </div>
        )}

        {/* Tile grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {tiles.map((tile) => (
            <Tile key={tile.id} tile={tile} onClick={() => selectTile(tile.id)} />
          ))}
        </div>

        <p className="text-xs text-gray-400 text-center mt-6">
          Showing up to 6 pairs. {set.cards.length > 6 ? `${set.cards.length - 6} cards not shown.` : ''}
        </p>
      </div>
    </div>
  );
}
