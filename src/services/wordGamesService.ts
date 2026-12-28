import { apiRequest } from "./apiClient";

export interface WordScrambleChallenge {
  id: number;
  scrambledWord: string;
  hint: string;
  letterCount: number;
  points: number;
}

export interface GuessWordChallenge {
  id: number;
  definition: string;
  partOfSpeech: string;
  letterCount: number;
  clues: string[];
  basePoints: number;
}

export interface WordMatchingChallenge {
  id: number;
  words: string[];
  meanings: string[];
  pointsPerMatch: number;
}

export interface SentenceBuilderChallenge {
  id: number;
  theme: string;
  scrambledWords: string[];
  hint: string;
  points: number;
}

export interface FillInTheBlankChallenge {
  id: number;
  sentenceWithBlank: string;
  hint: string;
  options: string[];
  points: number;
}

export interface GameDailyStatus {
  playedToday: number;
  dailyLimit: number;
  remainingToday: number;
}

export interface SubmitGameAnswerResponse {
  isCorrect: boolean;
  correctAnswer?: string;
  pointsEarned: number;
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  playedToday: number;
  dailyLimit: number;
  limitReached: boolean;
  newBadgesUnlocked: string[];
  message: string;
}

export const getGameDailyStatus = () =>
  apiRequest<GameDailyStatus>("/api/WordGames/Status");

export const getWordScrambleGames = () =>
  apiRequest<WordScrambleChallenge[]>("/api/WordGames/WordScramble");

export const getGuessWordGames = () =>
  apiRequest<GuessWordChallenge[]>("/api/WordGames/GuessTheWord");

export const getWordMatchingGame = () =>
  apiRequest<WordMatchingChallenge>("/api/WordGames/WordMatching");

export const getSentenceBuilderGames = () =>
  apiRequest<SentenceBuilderChallenge[]>("/api/WordGames/SentenceBuilder");

export const getFillInTheBlanksGames = () =>
  apiRequest<FillInTheBlankChallenge[]>("/api/WordGames/FillInTheBlanks");

export const submitGameAnswer = (payload: {
  gameType: string;
  challengeId: number;
  answer?: string;
  matches?: Record<string, string>;
  hintsUsed?: number;
}) =>
  apiRequest<SubmitGameAnswerResponse>("/api/WordGames/Submit", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export type FeaturedGameId = "match-meaning" | "guess-word" | "sentence-order";

export interface DailyGameWord {
  id: number;
  word: string;
  englishMeaning: string;
  tamilMeaning: string;
  exampleSentence: string;
}

export interface DailyGamePack {
  featuredGame: FeaturedGameId;
  words: DailyGameWord[];
}

export const getDailyGamePack = () =>
  apiRequest<DailyGamePack>("/api/games/daily-pack");
