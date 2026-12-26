import type { Question } from './quiz.ts';

/** One game: where the player is, what they picked for this question, and the score so far. */
export type Round = { questions: Question[]; at: number; picked: string | null; score: number };

export const startRound = (questions: Question[]): Round => ({ questions, at: 0, picked: null, score: 0 });
export const isOver = (round: Round) => round.at >= round.questions.length;
export const isLastQuestion = (round: Round) => round.at === round.questions.length - 1;

/** Only the first pick counts. */
export function pick(round: Round, option: string): Round {
  if (round.picked || isOver(round)) return round;
  return { ...round, picked: option, score: round.score + (option === round.questions[round.at].answer ? 1 : 0) };
}

export const nextQuestion = (round: Round): Round => ({ ...round, picked: null, at: round.at + 1 });
