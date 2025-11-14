export type QuizDifficulty = 'easy' | 'medium' | 'difficult';

export interface QuizRequest {
  theme: string;
  difficulty: QuizDifficulty;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
}

export interface QuizResponse {
  questions: QuizQuestion[];
}
