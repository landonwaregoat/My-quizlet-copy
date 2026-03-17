export interface Flashcard {
  id: string;
  term: string;
  definition: string;
  createdAt: number;
}

export interface StudySet {
  id: string;
  title: string;
  description: string;
  cards: Flashcard[];
  createdAt: number;
  updatedAt: number;
}

export interface CardProgress {
  cardId: string;
  correct: number;
  incorrect: number;
  lastStudied: number;
}

export interface SetProgress {
  setId: string;
  cards: Record<string, CardProgress>;
  lastStudied: number;
}

export interface Choice {
  cardId: string;
  definition: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  cardId: string;
  term: string;
  choices: Choice[];
}

export interface MatchTile {
  id: string;
  cardId: string;
  type: 'term' | 'definition';
  content: string;
  status: 'idle' | 'selected' | 'matched' | 'error';
}
