import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  points: number;
}

interface QuizStats {
  totalQuestions: number;
  correctAnswers: number;
  streak: number;
  bestStreak: number;
  totalPoints: number;
  timeLeft: number;
}

@Component({
  selector: 'app-quiz-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './quiz-form.html',
  styleUrl: './quiz-form.scss',
})
export class QuizForm implements OnInit, OnDestroy {
  private readonly apiUrl = 'https://epic-backend-f9tfcyn1d-beingmartinbmcs-projects.vercel.app/api/generic';

  currentQuestion: QuizQuestion | null = null;
  selectedAnswer: number | null = null;
  showAnswer = false;
  isLoading = false;
  gameStarted = false;
  gameEnded = false;
  selectedCategory = 'technology';
  selectedDifficulty: 'Easy' | 'Medium' | 'Hard' = 'Medium';
  questionTimer: any;
  gameTimer: any;

  private questionQueue: QuizQuestion[] = [];
  private currentQuestionIndex = 0;

  quizStats: QuizStats = {
    totalQuestions: 0,
    correctAnswers: 0,
    streak: 0,
    bestStreak: 0,
    totalPoints: 0,
    timeLeft: 30,
  };

  categories = [
    {
      value: 'technology',
      label: '💻 Technology & Programming',
      icon: '🚀',
      description: 'Web dev, programming languages, frameworks',
    },
    {
      value: 'science',
      label: '🧬 Science & Innovation',
      icon: '⚗️',
      description: 'Physics, chemistry, biology, discoveries',
    },
    {
      value: 'general',
      label: '🧠 General Knowledge',
      icon: '🌟',
      description: 'Mixed topics, current events, facts',
    },
    {
      value: 'history',
      label: '📚 History & Culture',
      icon: '🏛️',
      description: 'World history, civilizations, events',
    },
    {
      value: 'geography',
      label: '🌍 Geography & Nature',
      icon: '🗺️',
      description: 'Countries, capitals, landmarks, nature',
    },
    {
      value: 'sports',
      label: '⚽ Sports & Games',
      icon: '🏆',
      description: 'Sports facts, Olympics, records',
    },
  ];

  difficulties: { value: 'Easy' | 'Medium' | 'Hard'; label: string; description: string; color: string }[] = [
    { value: 'Easy', label: 'Easy', description: '10 points per question', color: 'success' },
    { value: 'Medium', label: 'Medium', description: '20 points per question', color: 'warning' },
    { value: 'Hard', label: 'Hard', description: '30 points per question', color: 'danger' },
  ];

  private fallbackQuestions: { [key: string]: QuizQuestion[] } = {
    technology: [
      {
        id: 1,
        question: 'Which programming language was created by Brendan Eich in 1995?',
        options: ['Python', 'JavaScript', 'Java', 'C++'],
        correctAnswer: 1,
        explanation: 'JavaScript was created by Brendan Eich in just 10 days in 1995 while he was working at Netscape.',
        difficulty: 'Medium', category: 'Technology', points: 20,
      },
      {
        id: 2,
        question: "What does 'API' stand for in software development?",
        options: ['Application Programming Interface', 'Automated Program Integration', 'Advanced Programming Instructions', 'Application Process Indicator'],
        correctAnswer: 0,
        explanation: 'API stands for Application Programming Interface, which allows different software applications to communicate with each other.',
        difficulty: 'Easy', category: 'Technology', points: 10,
      },
      {
        id: 3,
        question: 'Which company developed React.js?',
        options: ['Google', 'Microsoft', 'Facebook (Meta)', 'Twitter'],
        correctAnswer: 2,
        explanation: 'React.js was developed by Facebook (now Meta) and was first released in 2013.',
        difficulty: 'Medium', category: 'Technology', points: 20,
      },
      {
        id: 4,
        question: 'What does CSS stand for?',
        options: ['Computer Style Sheets', 'Cascading Style Sheets', 'Creative Style System', 'Colorful Style Sheets'],
        correctAnswer: 1,
        explanation: 'CSS stands for Cascading Style Sheets, used to describe the presentation of HTML documents.',
        difficulty: 'Easy', category: 'Technology', points: 10,
      },
      {
        id: 5,
        question: 'Which database is known as a NoSQL document database?',
        options: ['MySQL', 'PostgreSQL', 'MongoDB', 'Oracle'],
        correctAnswer: 2,
        explanation: 'MongoDB is a NoSQL document-oriented database that stores data in flexible, JSON-like documents.',
        difficulty: 'Medium', category: 'Technology', points: 20,
      },
    ],
    science: [
      {
        id: 6,
        question: 'What is the chemical symbol for Gold?',
        options: ['Go', 'Gd', 'Au', 'Ag'],
        correctAnswer: 2,
        explanation: "The chemical symbol for Gold is Au, which comes from the Latin word 'aurum' meaning gold.",
        difficulty: 'Medium', category: 'Science', points: 20,
      },
      {
        id: 7,
        question: 'How many chambers does a human heart have?',
        options: ['2', '3', '4', '5'],
        correctAnswer: 2,
        explanation: 'The human heart has 4 chambers: two atria (upper chambers) and two ventricles (lower chambers).',
        difficulty: 'Easy', category: 'Science', points: 10,
      },
      {
        id: 8,
        question: 'What is the speed of light in a vacuum?',
        options: ['300,000 km/s', '150,000 km/s', '500,000 km/s', '1,000,000 km/s'],
        correctAnswer: 0,
        explanation: 'Light travels at approximately 300,000 km/s (299,792,458 m/s) in a vacuum.',
        difficulty: 'Medium', category: 'Science', points: 20,
      },
      {
        id: 9,
        question: 'What planet has the most moons in our solar system?',
        options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
        correctAnswer: 1,
        explanation: 'Saturn has the most confirmed moons in our solar system, surpassing Jupiter in recent discoveries.',
        difficulty: 'Hard', category: 'Science', points: 30,
      },
      {
        id: 10,
        question: 'What is the powerhouse of the cell?',
        options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi apparatus'],
        correctAnswer: 2,
        explanation: 'Mitochondria are known as the powerhouse of the cell because they generate most of the cell\'s ATP energy.',
        difficulty: 'Easy', category: 'Science', points: 10,
      },
    ],
    general: [
      {
        id: 11,
        question: "Which planet is known as the 'Red Planet'?",
        options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
        correctAnswer: 1,
        explanation: "Mars is called the 'Red Planet' because of its reddish appearance, caused by iron oxide (rust) on its surface.",
        difficulty: 'Easy', category: 'General', points: 10,
      },
      {
        id: 12,
        question: 'What is the largest ocean on Earth?',
        options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'],
        correctAnswer: 3,
        explanation: 'The Pacific Ocean is the largest and deepest ocean, covering more than 63 million square miles.',
        difficulty: 'Easy', category: 'General', points: 10,
      },
      {
        id: 13,
        question: 'Who painted the Mona Lisa?',
        options: ['Michelangelo', 'Leonardo da Vinci', 'Raphael', 'Donatello'],
        correctAnswer: 1,
        explanation: 'The Mona Lisa was painted by Leonardo da Vinci, likely between 1503 and 1519.',
        difficulty: 'Easy', category: 'General', points: 10,
      },
      {
        id: 14,
        question: 'What is the tallest mountain in the world?',
        options: ['K2', 'Kangchenjunga', 'Mount Everest', 'Lhotse'],
        correctAnswer: 2,
        explanation: 'Mount Everest stands at 8,849 meters (29,032 ft) and is the tallest mountain above sea level.',
        difficulty: 'Easy', category: 'General', points: 10,
      },
      {
        id: 15,
        question: 'How many continents are there on Earth?',
        options: ['5', '6', '7', '8'],
        correctAnswer: 2,
        explanation: 'There are 7 continents: Africa, Antarctica, Asia, Australia, Europe, North America, and South America.',
        difficulty: 'Easy', category: 'General', points: 10,
      },
    ],
  };

  constructor(private readonly http: HttpClient) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.clearTimers();
  }

  async startGame() {
    this.gameStarted = true;
    this.gameEnded = false;
    this.resetQuizStats();

    this.isLoading = true;
    await this.fetchAllQuestions();
    this.isLoading = false;

    this.showNextFromQueue();
    this.startQuestionTimer();
  }

  resetQuizStats() {
    this.currentQuestionIndex = 0;
    this.quizStats = {
      totalQuestions: 0,
      correctAnswers: 0,
      streak: 0,
      bestStreak: 0,
      totalPoints: 0,
      timeLeft: 30,
    };
  }

  private async fetchAllQuestions() {
    try {
      const aiQuestions = await this.generateAllAIQuestions();
      if (aiQuestions && aiQuestions.length >= 5) {
        this.questionQueue = aiQuestions;
      } else {
        this.questionQueue = this.buildFallbackQueue();
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
      this.questionQueue = this.buildFallbackQueue();
    }
  }

  private showNextFromQueue() {
    this.selectedAnswer = null;
    this.showAnswer = false;
    this.quizStats.timeLeft = 30;

    if (this.currentQuestionIndex < this.questionQueue.length) {
      this.currentQuestion = this.questionQueue[this.currentQuestionIndex];
      this.currentQuestionIndex++;
    } else {
      this.currentQuestion = this.getFallbackQuestion();
    }
  }

  private async generateAllAIQuestions(): Promise<QuizQuestion[]> {
    const prompt = this.generateBatchPrompt();

    try {
      const response = await this.http
        .post(this.apiUrl, { prompt, text: '' })
        .toPromise();

      if (response && typeof response === 'object' && 'data' in (response as any)) {
        const responseData = (response as any).data as any;
        if (responseData?.choices?.length > 0) {
          const aiResponse = responseData.choices[0].message.content;
          return this.parseBatchResponse(aiResponse);
        }
      }
    } catch (error) {
      console.error('Error calling AI API:', error);
    }

    return [];
  }

  private generateBatchPrompt(): string {
    const categoryInfo = this.categories.find((c) => c.value === this.selectedCategory);
    const difficultyInfo = this.difficulties.find((d) => d.value === this.selectedDifficulty);

    return `Generate exactly 10 UNIQUE ${this.selectedDifficulty} difficulty quiz questions about ${categoryInfo?.label}.

CRITICAL REQUIREMENTS:
- All 10 questions must be COMPLETELY DIFFERENT from each other
- Cover DIVERSE subtopics within ${categoryInfo?.description}
- Vary question types: definitions, applications, history, facts, comparisons
- Use CURRENT and RELEVANT examples
- Make each question EDUCATIONAL and INTERESTING

STRICT FORMAT REQUIREMENTS:
- Respond with ONLY the formatted question data
- NO additional text, explanations, or markdown
- Separate each question block with a blank line
- Use the EXACT format below for EACH of the 10 questions

FORMAT (repeat 10 times):
QUESTION: [Your unique question here]
OPTION_A: [First option]
OPTION_B: [Second option]
OPTION_C: [Third option]
OPTION_D: [Fourth option]
CORRECT: [Letter of correct answer: A, B, C, or D]
EXPLANATION: [Brief explanation with additional context]

CONTENT GUIDELINES:
- ${this.selectedDifficulty} level: ${difficultyInfo?.description}
- Keep question and options under 80 characters each
- All options must be plausible and realistic
- Focus on practical knowledge and real-world applications

TOPIC VARIETY FOR ${categoryInfo?.label}:
${this.getTopicSuggestions(this.selectedCategory)}

Generate all 10 questions now:`;
  }

  private parseBatchResponse(aiResponse: string): QuizQuestion[] {
    const questions: QuizQuestion[] = [];
    const points = this.selectedDifficulty === 'Easy' ? 10 : this.selectedDifficulty === 'Medium' ? 20 : 30;

    const blocks = aiResponse.trim().split(/\n\s*\n/);

    for (const block of blocks) {
      const parsed = this.parseSingleBlock(block);
      if (parsed) {
        questions.push({
          ...parsed,
          id: Date.now() + questions.length,
          difficulty: this.selectedDifficulty,
          category: this.selectedCategory,
          points,
        });
      }
      if (questions.length >= 10) break;
    }

    if (questions.length < 10) {
      const lines = aiResponse.trim().split('\n');
      let currentBlock: string[] = [];
      for (const line of lines) {
        if (line.trim().startsWith('QUESTION:') && currentBlock.length > 0) {
          const parsed = this.parseSingleBlock(currentBlock.join('\n'));
          if (parsed && !questions.some(q => q.question === parsed.question)) {
            questions.push({
              ...parsed,
              id: Date.now() + questions.length,
              difficulty: this.selectedDifficulty,
              category: this.selectedCategory,
              points,
            });
          }
          currentBlock = [line];
        } else {
          currentBlock.push(line);
        }
        if (questions.length >= 10) break;
      }
      if (currentBlock.length > 0 && questions.length < 10) {
        const parsed = this.parseSingleBlock(currentBlock.join('\n'));
        if (parsed && !questions.some(q => q.question === parsed.question)) {
          questions.push({
            ...parsed,
            id: Date.now() + questions.length,
            difficulty: this.selectedDifficulty,
            category: this.selectedCategory,
            points,
          });
        }
      }
    }

    return questions;
  }

  private parseSingleBlock(block: string): Omit<QuizQuestion, 'id' | 'difficulty' | 'category' | 'points'> | null {
    try {
      const lines = block.trim().split('\n').map(l => l.trim());

      let question = '';
      const options: string[] = [];
      let correctAnswer = 0;
      let explanation = '';

      for (const line of lines) {
        if (line.startsWith('QUESTION:')) {
          question = line.substring('QUESTION:'.length).trim();
        } else if (line.startsWith('OPTION_A:')) {
          options[0] = line.substring('OPTION_A:'.length).trim();
        } else if (line.startsWith('OPTION_B:')) {
          options[1] = line.substring('OPTION_B:'.length).trim();
        } else if (line.startsWith('OPTION_C:')) {
          options[2] = line.substring('OPTION_C:'.length).trim();
        } else if (line.startsWith('OPTION_D:')) {
          options[3] = line.substring('OPTION_D:'.length).trim();
        } else if (line.startsWith('CORRECT:')) {
          const letter = line.substring('CORRECT:'.length).trim().toUpperCase();
          correctAnswer = ['A', 'B', 'C', 'D'].indexOf(letter);
        } else if (line.startsWith('EXPLANATION:')) {
          explanation = line.substring('EXPLANATION:'.length).trim();
        }
      }

      if (question && options.filter(Boolean).length === 4 && correctAnswer >= 0 && explanation) {
        return { question, options, correctAnswer, explanation };
      }
    } catch (error) {
      console.error('Error parsing question block:', error);
    }
    return null;
  }

  getTopicSuggestions(category: string): string {
    const suggestions: Record<string, string> = {
      technology: 'Programming languages, frameworks (React, Angular, Vue), databases, cloud computing, AI/ML, cybersecurity, mobile development, DevOps, blockchain, web standards',
      science: 'Physics discoveries, chemistry elements, biology evolution, space exploration, medical breakthroughs, environmental science, quantum mechanics, genetics, neuroscience',
      general: 'World records, cultural facts, geography trivia, current events, inventions, languages, literature, movies, music, social phenomena',
      history: 'Ancient civilizations, world wars, revolutions, famous leaders, empires, discoveries, cultural movements, important dates, historical innovations',
      geography: 'Countries and capitals, natural landmarks, climate zones, oceans and seas, mountain ranges, deserts, rivers, islands, population facts',
      sports: 'Olympic records, famous athletes, team histories, sporting innovations, championships, world cups, athletic achievements, sports science',
    };
    return suggestions[category] || 'Various topics within this category';
  }

  private buildFallbackQueue(): QuizQuestion[] {
    const pool = this.fallbackQuestions[this.selectedCategory] || this.fallbackQuestions['technology'];
    const points = this.selectedDifficulty === 'Easy' ? 10 : this.selectedDifficulty === 'Medium' ? 20 : 30;

    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const queue: QuizQuestion[] = [];

    for (let i = 0; i < 10; i++) {
      const source = shuffled[i % shuffled.length];
      queue.push({ ...source, id: Date.now() + i, points, difficulty: this.selectedDifficulty });
    }

    return queue;
  }

  getFallbackQuestion(): QuizQuestion {
    const pool = this.fallbackQuestions[this.selectedCategory] || this.fallbackQuestions['technology'];
    const randomIndex = Math.floor(Math.random() * pool.length);
    const points = this.selectedDifficulty === 'Easy' ? 10 : this.selectedDifficulty === 'Medium' ? 20 : 30;
    return { ...pool[randomIndex], id: Date.now(), points, difficulty: this.selectedDifficulty };
  }

  selectAnswer(answerIndex: number) {
    if (this.showAnswer || this.quizStats.timeLeft <= 0) return;
    this.selectedAnswer = answerIndex;
  }

  submitAnswer() {
    if (this.selectedAnswer === null || !this.currentQuestion) return;

    this.showAnswer = true;
    this.clearTimers();
    this.quizStats.totalQuestions++;

    const isCorrect = this.selectedAnswer === this.currentQuestion.correctAnswer;

    if (isCorrect) {
      this.quizStats.correctAnswers++;
      this.quizStats.streak++;
      this.quizStats.bestStreak = Math.max(this.quizStats.bestStreak, this.quizStats.streak);

      const points = this.currentQuestion.points;
      const timeBonus = Math.max(0, Math.floor((this.quizStats.timeLeft / 30) * 10));
      this.quizStats.totalPoints += points + timeBonus;
    } else {
      this.quizStats.streak = 0;
    }
  }

  nextQuestion() {
    if (this.quizStats.totalQuestions >= 10) {
      this.endGame();
    } else {
      this.showNextFromQueue();
      this.startQuestionTimer();
    }
  }

  startQuestionTimer() {
    this.quizStats.timeLeft = 30;
    this.questionTimer = setInterval(() => {
      this.quizStats.timeLeft--;
      if (this.quizStats.timeLeft <= 0) {
        this.timeUp();
      }
    }, 1000);
  }

  timeUp() {
    if (!this.showAnswer) {
      this.selectedAnswer = -1;
      this.submitAnswer();
    }
  }

  clearTimers() {
    if (this.questionTimer) {
      clearInterval(this.questionTimer);
      this.questionTimer = null;
    }
    if (this.gameTimer) {
      clearInterval(this.gameTimer);
      this.gameTimer = null;
    }
  }

  endGame() {
    this.gameEnded = true;
    this.gameStarted = false;
    this.clearTimers();
  }

  restartGame() {
    this.clearTimers();
    this.gameEnded = false;
    this.startGame();
  }

  getScorePercentage(): number {
    return this.quizStats.totalQuestions > 0
      ? Math.round((this.quizStats.correctAnswers / this.quizStats.totalQuestions) * 100)
      : 0;
  }

  getScoreGrade(): string {
    const percentage = this.getScorePercentage();
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    return 'D';
  }

  getPerformanceMessage(): string {
    const percentage = this.getScorePercentage();
    if (percentage >= 90) return "🌟 Outstanding! You're a quiz master!";
    if (percentage >= 80) return '🎉 Excellent work! Very impressive!';
    if (percentage >= 70) return '👍 Good job! You know your stuff!';
    if (percentage >= 60) return '💪 Not bad! Keep learning and improving!';
    return '📚 Great effort! Practice makes perfect!';
  }

  getCategoryIcon(): string {
    return this.categories.find((c) => c.value === this.selectedCategory)?.icon || '🎮';
  }

  getCategoryLabel(): string {
    return this.categories.find((c) => c.value === this.selectedCategory)?.label || 'Quiz';
  }

  getDifficultyColor(): string {
    return this.difficulties.find((d) => d.value === this.selectedDifficulty)?.color || 'primary';
  }

  getTimeBonus(): number {
    return Math.max(0, Math.floor((this.quizStats.timeLeft / 30) * 10));
  }

  getTotalPoints(): number {
    if (!this.currentQuestion) return 0;
    return this.currentQuestion.points + this.getTimeBonus();
  }
}
