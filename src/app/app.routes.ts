import { Routes } from '@angular/router';
import { QuizForm } from './components/quiz-form/quiz-form';

export const routes: Routes = [
  {
    path: '',
    component: QuizForm,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
