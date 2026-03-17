import { Flashcard, QuizQuestion, Choice } from '@/types';

export function generateQuizQuestions(cards: Flashcard[]): QuizQuestion[] {
  const questions: QuizQuestion[] = [];

  for (const card of cards) {
    const others = cards.filter((c) => c.id !== card.id);
    const shuffledOthers = [...others].sort(() => Math.random() - 0.5);
    const distractors = shuffledOthers.slice(0, 3);

    const choices: Choice[] = [
      { cardId: card.id, definition: card.definition, isCorrect: true },
      ...distractors.map((d) => ({
        cardId: d.id,
        definition: d.definition,
        isCorrect: false,
      })),
    ].sort(() => Math.random() - 0.5);

    questions.push({ cardId: card.id, term: card.term, choices });
  }

  return questions.sort(() => Math.random() - 0.5);
}
