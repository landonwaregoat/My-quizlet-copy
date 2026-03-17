import { useState, useCallback, useMemo } from 'react';
import { Flashcard } from '@/types';

interface StudySessionState {
  order: string[];
  currentIndex: number;
  isFlipped: boolean;
  results: Record<string, 'correct' | 'incorrect' | 'skipped'>;
  finished: boolean;
}

export function useStudySession(cards: Flashcard[], shuffle: boolean) {
  const order = useMemo(() => {
    const ids = cards.map((c) => c.id);
    if (shuffle) return [...ids].sort(() => Math.random() - 0.5);
    return ids;
  }, [cards, shuffle]);

  const [state, setState] = useState<StudySessionState>({
    order,
    currentIndex: 0,
    isFlipped: false,
    results: {},
    finished: false,
  });

  const currentCard = cards.find((c) => c.id === state.order[state.currentIndex]) ?? null;
  const totalCards = state.order.length;
  const isLastCard = state.currentIndex === totalCards - 1;

  const flip = useCallback(() => {
    setState((s) => ({ ...s, isFlipped: !s.isFlipped }));
  }, []);

  const next = useCallback(() => {
    setState((s) => {
      if (s.currentIndex >= totalCards - 1) return { ...s, finished: true };
      return { ...s, currentIndex: s.currentIndex + 1, isFlipped: false };
    });
  }, [totalCards]);

  const prev = useCallback(() => {
    setState((s) => ({
      ...s,
      currentIndex: Math.max(0, s.currentIndex - 1),
      isFlipped: false,
    }));
  }, []);

  const markResult = useCallback(
    (outcome: 'correct' | 'incorrect') => {
      setState((s) => {
        const cardId = s.order[s.currentIndex];
        const newResults = { ...s.results, [cardId]: outcome };
        if (s.currentIndex >= totalCards - 1) {
          return { ...s, results: newResults, finished: true };
        }
        return { ...s, results: newResults, currentIndex: s.currentIndex + 1, isFlipped: false };
      });
    },
    [totalCards]
  );

  const restart = useCallback(() => {
    const ids = cards.map((c) => c.id);
    const newOrder = shuffle ? [...ids].sort(() => Math.random() - 0.5) : ids;
    setState({ order: newOrder, currentIndex: 0, isFlipped: false, results: {}, finished: false });
  }, [cards, shuffle]);

  return { currentCard, currentIndex: state.currentIndex, totalCards, isFlipped: state.isFlipped, results: state.results, finished: state.finished, isLastCard, flip, next, prev, markResult, restart };
}
