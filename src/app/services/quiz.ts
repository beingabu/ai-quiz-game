import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { QuizQuestion, QuizRequest, QuizResponse } from '../models';

@Injectable({
  providedIn: 'root',
})
export class Quiz {
  private readonly apiUrl = 'https://epic-backend-f9tfcyn1d-beingmartinbmcs-projects.vercel.app/api/generic';
  private readonly maxQuestions = 10;
  private seenQuestions = new Set<string>();

  constructor(private readonly http: HttpClient) {}

  reset(): void {
    this.seenQuestions.clear();
  }

  generateQuiz(request: QuizRequest): Observable<QuizQuestion[]> {
    const prompt = this.buildPrompt(request);

    return this.http
      .post<QuizResponse | any>(this.apiUrl, {
        prompt,
        text: '',
      })
      .pipe(
        map((raw) => this.normalizeResponse(raw)),
        map((response) => this.filterAndLimitQuestions(response.questions)),
      );
  }

  private buildPrompt(request: QuizRequest): string {
    return [
      `Generate a JSON object for a quiz with exactly ${this.maxQuestions} non-repetitive multiple-choice questions.`,
      `Theme: ${request.theme}.`,
      `Difficulty: ${request.difficulty}.`,
      'Return data strictly in this JSON shape:',
      '{ "questions": [ { "id": "string", "question": "string", "options": ["A", "B", "C", "D"], "answer": "one of the options", "explanation": "string (optional)" } ] }',
      'Do not include any markdown, prose, or code fences. Only return valid JSON.',
    ].join(' ');
  }

  private normalizeResponse(raw: QuizResponse | any): QuizResponse {
    if (raw && Array.isArray((raw as any).questions)) {
      return raw as QuizResponse;
    }

    if (Array.isArray(raw)) {
      return { questions: raw as QuizQuestion[] };
    }

    return { questions: [] };
  }

  private filterAndLimitQuestions(questions: QuizQuestion[]): QuizQuestion[] {
    const unique: QuizQuestion[] = [];

    for (const q of questions) {
      const normalizedText = this.normalizeQuestionText(q.question);

      if (!normalizedText || this.seenQuestions.has(normalizedText)) {
        continue;
      }

      this.seenQuestions.add(normalizedText);
      unique.push({
        ...q,
        id: q.id ?? normalizedText,
        options: Array.isArray(q.options)
          ? q.options.map((o) => String(o).trim()).filter((o) => !!o)
          : [],
        question: q.question.trim(),
        answer: q.answer?.toString().trim(),
      });

      if (unique.length >= this.maxQuestions) {
        break;
      }
    }

    return unique;
  }

  private normalizeQuestionText(text: string | undefined | null): string {
    return (text ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
  }
}
