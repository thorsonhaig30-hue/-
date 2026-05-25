import { Question, Operator } from '../types';

// Helper to get random integer in range [min, max]
function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Shuffle helper
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Generate unique distractor options that look realistic
function generateOptions(correctAnswer: number, category: string): number[] {
  const optionsSet = new Set<number>();
  optionsSet.add(correctAnswer);

  const maxAttempts = 50;
  let attempts = 0;

  while (optionsSet.size < 4 && attempts < maxAttempts) {
    attempts++;
    let distractor = correctAnswer;
    const offsetType = getRandomInt(1, 4);

    if (offsetType === 1) {
      // Small offset
      distractor += getRandomInt(-5, 5);
    } else if (offsetType === 2) {
      // Tens offset
      distractor += getRandomInt(-1, 1) * 10 + getRandomInt(-2, 2);
    } else if (offsetType === 3) {
      // If it is 2-digit, swap digits (e.g., 23 -> 32)
      if (correctAnswer >= 10 && correctAnswer < 100) {
        const ones = correctAnswer % 10;
        const tens = Math.floor(correctAnswer / 10);
        const swapped = ones * 10 + tens;
        if (swapped !== correctAnswer && swapped > 0 && swapped <= 150) {
          distractor = swapped;
        } else {
          distractor += getRandomInt(-3, 3);
        }
      } else {
        distractor += getRandomInt(-3, 3);
      }
    } else {
      // Category specific smart noise
      if (category === 'multiplication' || category === 'division') {
        const offsetMultiplier = getRandomInt(-2, 2);
        if (offsetMultiplier !== 0) {
          distractor += offsetMultiplier * (getRandomInt(2, 5));
        } else {
          distractor += getRandomInt(-4, 4);
        }
      } else {
        distractor += getRandomInt(-9, 9);
      }
    }

    // Keep distractors positive and reasonable
    if (distractor > 0 && distractor !== correctAnswer && distractor <= 150) {
      optionsSet.add(distractor);
    }
  }

  // Fallback if we couldn't generate 4 unique options
  while (optionsSet.size < 4) {
    let fallback = correctAnswer + getRandomInt(-15, 15);
    if (fallback > 0 && fallback !== correctAnswer) {
      optionsSet.add(fallback);
    }
  }

  return shuffleArray(Array.from(optionsSet));
}

// Generate single question of specific category
export function generateQuestion(category: 'addition' | 'subtraction' | 'multiplication' | 'division', id: number): Question {
  let operand1 = 0;
  let operand2 = 0;
  let operator: Operator = '+';
  let correctAnswer = 0;

  switch (category) {
    case 'addition': {
      // 2-digit + 2-digit, sum within 100
      operator = '+';
      operand1 = getRandomInt(10, 80);
      operand2 = getRandomInt(10, 100 - operand1);
      // Fallback safeguard in case operand2 turns out < 10 (though the arithmetic bounds protect it)
      if (operand2 < 10) operand2 = getRandomInt(10, 20);
      correctAnswer = operand1 + operand2;
      break;
    }
    case 'subtraction': {
      // 2-digit - 2-digit, result fits grade-2 (positive, non-zero, usually subtract without borrowing sometimes, or normal 2-digit - 2-digit)
      operator = '-';
      operand1 = getRandomInt(20, 99);
      operand2 = getRandomInt(10, operand1 - 1);
      // Ensure we subtract 2-digit from 2-digit (i.e. operand2 >= 10)
      if (operand2 < 10) operand2 = 10;
      correctAnswer = operand1 - operand2;
      break;
    }
    case 'multiplication': {
      // 2-digit * 1-digit, product <= 100
      operator = '×';
      operand1 = getRandomInt(10, 49);
      operand2 = getRandomInt(2, Math.floor(100 / operand1));
      // Ensure operand2 is in range [2, 9]
      if (operand2 < 2) operand2 = 2;
      if (operand2 > 9) operand2 = getRandomInt(2, 5);
      correctAnswer = operand1 * operand2;
      break;
    }
    case 'division': {
      // 2-digit / 1-digit, exact division, dividend <= 100, quotient in grade 2 level
      operator = '÷';
      const quotient = getRandomInt(2, 20);
      operand2 = getRandomInt(2, 9); // divisor 1-digit
      operand1 = quotient * operand2; // dividend
      // Ensure dividend is safe 2-digit <= 100
      if (operand1 > 100 || operand1 < 10) {
        // Fallback to simple values
        const quotients = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20];
        const chosenQuotient = quotients[getRandomInt(0, quotients.length - 1)];
        const chosenDivisor = getRandomInt(2, 9);
        operand2 = chosenDivisor;
        operand1 = chosenQuotient * chosenDivisor;
        if (operand1 > 100) {
          operand1 = 24;
          operand2 = 4;
        }
      }
      correctAnswer = operand1 / operand2;
      break;
    }
  }

  return {
    id,
    operand1,
    operand2,
    operator,
    correctAnswer,
    options: generateOptions(correctAnswer, category),
    category,
  };
}

// Generate full set of 20 questions (5 of each)
export function generateFullQuizSet(): Question[] {
  const quizSet: Question[] = [];
  let globalId = 1;

  // 5 Addition
  for (let i = 0; i < 5; i++) {
    quizSet.push(generateQuestion('addition', globalId++));
  }

  // 5 Subtraction
  for (let i = 0; i < 5; i++) {
    quizSet.push(generateQuestion('subtraction', globalId++));
  }

  // 5 Multiplication
  for (let i = 0; i < 5; i++) {
    quizSet.push(generateQuestion('multiplication', globalId++));
  }

  // 5 Division
  for (let i = 0; i < 5; i++) {
    quizSet.push(generateQuestion('division', globalId++));
  }

  // Let's shuffle within categories or deliver them category-by-category.
  // Delivering them by category is great as children master one operation type first!
  // But let's support both. Category-by-category is very cute (shows mini-stages!).
  return quizSet;
}
