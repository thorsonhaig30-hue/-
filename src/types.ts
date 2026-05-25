export type Operator = '+' | '-' | '×' | '÷';

export interface Question {
  id: number;
  operand1: number;
  operand2: number;
  operator: Operator;
  correctAnswer: number;
  options: number[];
  category: 'addition' | 'subtraction' | 'multiplication' | 'division';
}

export interface UserAnswer {
  questionId: number;
  selectedAnswer: number;
  isCorrect: boolean;
  timestamp: number;
}
