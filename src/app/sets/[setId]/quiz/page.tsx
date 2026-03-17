'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useStudySets } from '@/hooks/useStudySets';
import { useQuizSession } from '@/hooks/useQuizSession';
import { ModeNav } from '@/components/layout/ModeNav';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';

export default function QuizPage() {
  const { setId } = useParams<{ setId: string }>();
  const { sets, recordResult } = useStudySets();
  const set = sets.find((s) => s.id === setId);

  const {
    currentQuestion,
    currentIndex,
    totalQuestions,
    selectedChoice,
    showFeedback,
    score,
    finished,
    isLastQuestion,
    selectChoice,
    nextQuestion,
    restart,
  } = useQuizSession(set?.cards ?? []);

  if (!set) {
    return (
      <div className="text-center py-24">
        <p className="text-gray-500 mb-4">Set not found.</p>
        <Link href="/"><Button variant="secondary">Go home</Button></Link>
      </div>
    );
  }

  if (set.cards.length < 4) {
    return (
      <div>
        <ModeNav setId={setId} />
        <div className="text-center py-24">
          <p className="text-3xl mb-4">📝</p>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Not enough cards</h2>
          <p className="text-gray-500 mb-6">Quiz mode requires at least 4 cards. You have {set.cards.length}.</p>
          <Link href={`/sets/${setId}`}><Button variant="secondary">Add Cards</Button></Link>
        </div>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((score / totalQuestions) * 100);
    return (
      <div>
        <ModeNav setId={setId} />
        <div className="max-w-md mx-auto text-center py-16">
          <p className="text-5xl mb-4">{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</p>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
          <p className="text-gray-500 mb-2">Score: {score} / {totalQuestions}</p>
          <p className="text-3xl font-bold text-indigo-600 mb-6">{pct}%</p>
          <div className="flex justify-center gap-3">
            <Button onClick={restart}>Retake Quiz</Button>
            <Link href={`/sets/${setId}`}><Button variant="secondary">Back to Set</Button></Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ModeNav setId={setId} />
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-gray-500">Question {currentIndex + 1} of {totalQuestions}</p>
          <p className="text-sm font-medium text-indigo-600">Score: {score}</p>
        </div>
        <ProgressBar value={currentIndex / totalQuestions} className="mb-8" />

        {/* Question */}
        {currentQuestion && (
          <div>
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 mb-6 text-center">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Define this term</p>
              <p className="text-2xl font-semibold text-gray-900">{currentQuestion.term}</p>
            </div>

            {/* Choices */}
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.choices.map((choice) => {
                let style = 'bg-white border-gray-200 text-gray-800 hover:border-indigo-400 hover:bg-indigo-50';
                if (showFeedback) {
                  if (choice.isCorrect) {
                    style = 'bg-green-50 border-green-400 text-green-800';
                  } else if (selectedChoice === choice.cardId && !choice.isCorrect) {
                    style = 'bg-red-50 border-red-400 text-red-800';
                  } else {
                    style = 'bg-white border-gray-200 text-gray-400 opacity-60';
                  }
                }

                return (
                  <button
                    key={choice.cardId}
                    onClick={() => {
                      if (!showFeedback) {
                        selectChoice(choice.cardId);
                        const isCorrect = choice.isCorrect;
                        recordResult(setId, currentQuestion.cardId, isCorrect ? 'correct' : 'incorrect');
                      }
                    }}
                    disabled={showFeedback}
                    className={`w-full text-left px-5 py-4 rounded-xl border-2 font-medium text-sm transition-all ${style}`}
                  >
                    {choice.definition}
                    {showFeedback && choice.isCorrect && ' ✓'}
                    {showFeedback && selectedChoice === choice.cardId && !choice.isCorrect && ' ✗'}
                  </button>
                );
              })}
            </div>

            {/* Next button */}
            {showFeedback && (
              <div className="mt-6 flex justify-end">
                <Button onClick={nextQuestion}>
                  {isLastQuestion ? 'See Results' : 'Next Question →'}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
