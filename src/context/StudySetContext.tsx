'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { StudySet, Flashcard, SetProgress, CardProgress } from '@/types';
import { getItem, setItem } from '@/lib/localStorage';
import { generateId } from '@/lib/generateId';

const SETS_KEY = 'quizlet_sets';
const PROGRESS_KEY = 'quizlet_progress';

interface StudySetContextValue {
  sets: StudySet[];
  progress: Record<string, SetProgress>;
  createSet: (title: string, description: string, cards?: Array<{ term: string; definition: string }>) => StudySet;
  updateSet: (setId: string, partial: Partial<Pick<StudySet, 'title' | 'description'>>) => void;
  deleteSet: (setId: string) => void;
  addCard: (setId: string, term: string, definition: string) => void;
  updateCard: (setId: string, cardId: string, partial: Partial<Pick<Flashcard, 'term' | 'definition'>>) => void;
  deleteCard: (setId: string, cardId: string) => void;
  recordResult: (setId: string, cardId: string, outcome: 'correct' | 'incorrect') => void;
}

const StudySetContext = createContext<StudySetContextValue | null>(null);

export function StudySetProvider({ children }: { children: React.ReactNode }) {
  const [sets, setSets] = useState<StudySet[]>([]);
  const [progress, setProgress] = useState<Record<string, SetProgress>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSets(getItem<StudySet[]>(SETS_KEY, []));
    setProgress(getItem<Record<string, SetProgress>>(PROGRESS_KEY, {}));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      setItem(SETS_KEY, sets);
    }
  }, [sets, hydrated]);

  useEffect(() => {
    if (hydrated) {
      setItem(PROGRESS_KEY, progress);
    }
  }, [progress, hydrated]);

  const createSet = useCallback(
    (title: string, description: string, cards: Array<{ term: string; definition: string }> = []): StudySet => {
      const now = Date.now();
      const newSet: StudySet = {
        id: generateId(),
        title,
        description,
        cards: cards.map((c) => ({
          id: generateId(),
          term: c.term,
          definition: c.definition,
          createdAt: now,
        })),
        createdAt: now,
        updatedAt: now,
      };
      setSets((prev) => [newSet, ...prev]);
      return newSet;
    },
    []
  );

  const updateSet = useCallback((setId: string, partial: Partial<Pick<StudySet, 'title' | 'description'>>) => {
    setSets((prev) =>
      prev.map((s) => (s.id === setId ? { ...s, ...partial, updatedAt: Date.now() } : s))
    );
  }, []);

  const deleteSet = useCallback((setId: string) => {
    setSets((prev) => prev.filter((s) => s.id !== setId));
    setProgress((prev) => {
      const next = { ...prev };
      delete next[setId];
      return next;
    });
  }, []);

  const addCard = useCallback((setId: string, term: string, definition: string) => {
    const card: Flashcard = { id: generateId(), term, definition, createdAt: Date.now() };
    setSets((prev) =>
      prev.map((s) =>
        s.id === setId ? { ...s, cards: [...s.cards, card], updatedAt: Date.now() } : s
      )
    );
  }, []);

  const updateCard = useCallback(
    (setId: string, cardId: string, partial: Partial<Pick<Flashcard, 'term' | 'definition'>>) => {
      setSets((prev) =>
        prev.map((s) =>
          s.id === setId
            ? {
                ...s,
                cards: s.cards.map((c) => (c.id === cardId ? { ...c, ...partial } : c)),
                updatedAt: Date.now(),
              }
            : s
        )
      );
    },
    []
  );

  const deleteCard = useCallback((setId: string, cardId: string) => {
    setSets((prev) =>
      prev.map((s) =>
        s.id === setId
          ? { ...s, cards: s.cards.filter((c) => c.id !== cardId), updatedAt: Date.now() }
          : s
      )
    );
  }, []);

  const recordResult = useCallback((setId: string, cardId: string, outcome: 'correct' | 'incorrect') => {
    const now = Date.now();
    setProgress((prev) => {
      const setProgress = prev[setId] ?? { setId, cards: {}, lastStudied: now };
      const cardProg: CardProgress = setProgress.cards[cardId] ?? { cardId, correct: 0, incorrect: 0, lastStudied: now };
      return {
        ...prev,
        [setId]: {
          ...setProgress,
          lastStudied: now,
          cards: {
            ...setProgress.cards,
            [cardId]: {
              ...cardProg,
              correct: cardProg.correct + (outcome === 'correct' ? 1 : 0),
              incorrect: cardProg.incorrect + (outcome === 'incorrect' ? 1 : 0),
              lastStudied: now,
            },
          },
        },
      };
    });
  }, []);

  return (
    <StudySetContext.Provider
      value={{ sets, progress, createSet, updateSet, deleteSet, addCard, updateCard, deleteCard, recordResult }}
    >
      {children}
    </StudySetContext.Provider>
  );
}

export function useStudySetContext(): StudySetContextValue {
  const ctx = useContext(StudySetContext);
  if (!ctx) throw new Error('useStudySetContext must be used within StudySetProvider');
  return ctx;
}
