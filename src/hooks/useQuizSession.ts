import { useState, useCallback, useMemo } from 'react';
import { Flashcard, QuizQuestion } from '@/types';
import { generateQuizQuestions } from '@/lib/quizUtils';

interface QuizSessionState {
  questions: QuizQuestion[];
  currentIndex: number;
  answers: Record<number, string>;
  selectedChoice: string | null;
  showFeedback: boolean;
  score: number;
  finished: boolean;
}

export function useQuizSession(cards: Flashcard[]) {
  const questions = useMemo(() => generateQuizQuestions(cards), [cards]);

  const [state, setState] = useState<QuizSessionState>({
    questions,
    currentIndex: 0,
    answers: {},
    selectedChoice: null,
    showFeedback: false,
    score: 0,
    finished: false,
  });

  const currentQuestion = state.questions[state.currentIndex] ?? null;
  const isLastQuestion = state.currentIndex === state.questions.length - 1;

  const selectChoice = useCallback(
    (choiceCardId: string) => {
      if (state.showFeedback) return;
      const isCorrect = state.questions[state.currentIndex]?.choices.find(
        (c) => c.cardId === choiceCardId
      )?.isCorrect;
      setState((s) => ({
        ...s,
        selectedChoice: choiceCardId,
        showFeedback: true,
        score: s.score + (isCorrect ? 1 : 0),
        answers: { ...s.answers, [s.currentIndex]: choiceCardId },
      }));
    },
    [state.showFeedback, state.questions, state.currentIndex]
  );

  const nextQuestion = useCallback(() => {
    setState((s) => {
      if (s.currentIndex >= s.questions.length - 1) {
        return { ...s, finished: true };
      }
      return { ...s, currentIndex: s.currentIndex + 1, selectedChoice: null, showFeedback: false };
    });
  }, []);

  const restart = useCallback(() => {
    const newQuestions = generateQuizQuestions(cards);
    setState({
      questions: newQuestions,
      currentIndex: 0,
      answers: {},
      selectedChoice: null,
      showFeedback: false,
      score: 0,
      finished: false,
    });
  }, [cards]);

  return {
    currentQuestion,
    currentIndex: state.currentIndex,
    totalQuestions: state.questions.length,
    selectedChoice: state.selectedChoice,
    showFeedback: state.showFeedback,
    score: state.score,
    finished: state.finished,
    isLastQuestion,
    selectChoice,
    nextQuestion,
    restart,
  };
}
