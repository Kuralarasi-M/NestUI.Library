import { getLoggedInUser } from "./authServices";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://localhost:7062";

export interface DailyWord {
  id: number;
  order: number;
  word: string;
  partOfSpeech?: string;
  meaning: string;
  exampleSentence?: string;
  phonetic?: string;
  audioUrl?: string;
  difficulty: string;
  isLearned: boolean;
}

export interface DailyBatchResponse {
  date: string;
  timezone: string;
  words: DailyWord[];
}

export async function getDailyWords(): Promise<DailyBatchResponse> {
  const user = getLoggedInUser();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (user?.token) {
    headers["Authorization"] = `Bearer ${user.token}`;
  }

  const response = await fetch(`${API_BASE_URL}/api/EnglishLearning/DailyWords`, {
    headers,
  });

  if (!response.ok) {
    throw new Error(`Failed to load Daily Words: ${response.statusText}`);
  }

  return response.json();
}

export async function markWordLearned(wordId: number): Promise<boolean> {
  const user = getLoggedInUser();
  if (!user?.token) return false;

  const response = await fetch(`${API_BASE_URL}/api/EnglishLearning/Words/${wordId}/learned`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${user.token}`,
    },
  });

  return response.ok;
}
