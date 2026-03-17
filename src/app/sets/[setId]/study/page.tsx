'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useStudySets } from '@/hooks/useStudySets';
import { useStudySession } from '@/hooks/useStudySession';
import { ModeNav } from '@/components/layout/ModeNav';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';

export default function StudyPage() {
  const { setId } = useParams<{ setId: string }>();
  const { sets, recordResult } = useStudySets();
  const set = sets.find((s) => s.id === setId);
  const [shuffle, setShuffle] = useState(false);

  const { currentCard, currentIndex, totalCards, isFlipped, results, finished, flip, next, prev, markResult, restart } =
    useStudySession(set?.cards ?? [], shuffle);

  if (!set) {
    return (
      <div className="text-center py-24">
        <p className="text-gray-500 mb-4">Set not found.</p>
        <Link href="/"><Button variant="secondary">Go home</Button></Link>
      </div>
    );
  }

  if (set.cards.length === 0) {
    return (
      <div>
        <ModeNav setId={setId} />
        <div className="text-center py-24">
          <p className="text-2xl mb-4">📭</p>
          <p className="text-gray-500 mb-4">This set has no cards yet.</p>
          <Link href={`/sets/${setId}`}><Button variant="secondary">Add Cards</Button></Link>
        </div>
      </div>
    );
  }

  if (finished) {
    const correctCount = Object.values(results).filter((r) => r === 'correct').length;
    const incorrectCount = Object.values(results).filter((r) => r === 'incorrect').length;
    const pct = Math.round((correctCount / totalCards) * 100);
    return (
      <div>
        <ModeNav setId={setId} />
        <div className="max-w-md mx-auto text-center py-16">
          <p className="text-5xl mb-4">{pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪'}</p>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Session Complete!</h2>
          <p className="text-gray-500 mb-6">You got {correctCount} of {totalCards} correct ({pct}%)</p>
          <div className="flex justify-center gap-3">
            <Button onClick={restart}>Study Again</Button>
            <Link href={`/sets/${setId}`}><Button variant="secondary">Back to Set</Button></Link>
          </div>
          {incorrectCount > 0 && (
            <div className="mt-8 text-left bg-red-50 rounded-xl p-4">
              <p className="text-sm font-medium text-red-700 mb-3">Still learning:</p>
              {Object.entries(results)
                .filter(([, r]) => r === 'incorrect')
                .map(([cardId]) => {
                  const card = set.cards.find((c) => c.id === cardId);
                  if (!card) return null;
                  return (
                    <div key={cardId} className="mb-2">
                      <p className="text-sm font-medium text-gray-900">{card.term}</p>
                      <p className="text-sm text-gray-600">{card.definition}</p>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <ModeNav setId={setId} />

      <div className="max-w-2xl mx-auto">
        {/* Controls bar */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">{currentIndex + 1} / {totalCards}</p>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input type="checkbox" checked={shuffle} onChange={(e) => setShuffle(e.target.checked)} className="rounded" />
              Shuffle
            </label>
            <Button size="sm" variant="ghost" onClick={restart}>Restart</Button>
          </div>
        </div>

        <ProgressBar value={(currentIndex) / totalCards} className="mb-6" />

        {/* Flashcard */}
        {currentCard && (
          <div
            className="flip-card-container w-full cursor-pointer mb-6"
            style={{ height: '300px' }}
            onClick={flip}
          >
            <div className={`flip-card w-full h-full`} style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
              {/* Front */}
              <div className="flip-card-face bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center justify-center p-8">
                <p className="text-xs text-gray-400 mb-4 uppercase tracking-wide">Term</p>
                <p className="text-2xl font-semibold text-gray-900 text-center">{currentCard.term}</p>
                <p className="text-xs text-gray-400 mt-6">Click to flip</p>
              </div>
              {/* Back */}
              <div className="flip-card-face flip-card-back bg-indigo-50 rounded-2xl border border-indigo-200 shadow-sm flex flex-col items-center justify-center p-8">
                <p className="text-xs text-indigo-400 mb-4 uppercase tracking-wide">Definition</p>
                <p className="text-2xl font-semibold text-gray-900 text-center">{currentCard.definition}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between gap-4">
          <Button variant="secondary" onClick={prev} disabled={currentIndex === 0}>← Prev</Button>

          {isFlipped && currentCard && (
            <div className="flex gap-3">
              <Button
                variant="danger"
                onClick={() => {
                  recordResult(setId, currentCard.id, 'incorrect');
                  markResult('incorrect');
                }}
              >
                Still learning
              </Button>
              <Button
                onClick={() => {
                  recordResult(setId, currentCard.id, 'correct');
                  markResult('correct');
                }}
                className="bg-green-600 hover:bg-green-700"
              >
                Got it ✓
              </Button>
            </div>
          )}

          {!isFlipped && (
            <Button variant="secondary" onClick={next}>
              {currentIndex === totalCards - 1 ? 'Finish' : 'Skip →'}
            </Button>
          )}

          {isFlipped && (
            <Button variant="secondary" onClick={next}>
              {currentIndex === totalCards - 1 ? 'Finish' : 'Next →'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
