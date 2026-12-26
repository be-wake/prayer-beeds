import type { Question } from './quiz.ts';

/** One game: where the player is, what they picked for this question, and the score so far. */
export type Round = {
  questions: Question[];
  at: number;
  /** The pick that settled this question. */
  picked: string | null;
  /** Wrong picks so far on this question, when another try is allowed. */
  missed: string[];
  score: number;
  /** Try until right. The score still counts first tries only. */
  retry: boolean;
};

export const startRound = (questions: Question[], retry = false): Round => ({ questions, at: 0, picked: null, missed: [], score: 0, retry });
export const isOver = (round: Round) => round.at >= round.questions.length;
export const isLastQuestion = (round: Round) => round.at === round.questions.length - 1;

/** Only the first pick can score. */
export function pick(round: Round, option: string): Round {
  if (round.picked || isOver(round) || round.missed.includes(option)) return round;
  const right = option === round.questions[round.at].answer;
  if (!right && round.retry) return { ...round, missed: [...round.missed, option] };
  return { ...round, picked: option, score: round.score + (right && !round.missed.length ? 1 : 0) };
}

export const nextQuestion = (round: Round): Round => ({ ...round, picked: null, missed: [], at: round.at + 1 });
