import { apiRequest } from "./apiClient";

export interface DailyWord {
  id: number;
  order: number;
  word: string;
  partOfSpeech?: string;
  meaning: string;
  tamilMeaning?: string;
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
  notice?: string;
}

export interface AdminVocabularyWord {
  id: number;
  word: string;
  partOfSpeech?: string;
  meaning: string;
  tamilMeaning?: string;
  exampleSentence?: string;
  phonetic?: string;
  audioUrl?: string;
  difficulty: string;
  fetchStatus: "Pending" | "Completed" | "Failed";
  fetchAttempts: number;
  lastFetchAttemptAt?: string;
  lastFetchError?: string;
  isActive: boolean;
  isPublished: boolean;
  createdAt: string;
}

export const getDailyWords = () =>
  apiRequest<DailyBatchResponse>("/api/EnglishLearning/DailyWords");

export const markWordAsLearned = (wordId: number) =>
  apiRequest<{ success: boolean; message: string }>(
    `/api/EnglishLearning/Words/${wordId}/learned`,
    { method: "POST" }
  );

export const getAdminWords = (fetchStatus?: string, search?: string) => {
  const params = new URLSearchParams();
  if (fetchStatus && fetchStatus !== "All") params.set("fetchStatus", fetchStatus);
  if (search) params.set("search", search);
  const qs = params.toString();
  return apiRequest<AdminVocabularyWord[]>(`/api/EnglishLearning/Admin/Words${qs ? `?${qs}` : ""}`);
};

export const addAdminWord = (payload: {
  word: string;
  tamilMeaning?: string;
  difficulty: string;
  isActive: boolean;
}) =>
  apiRequest<AdminVocabularyWord>("/api/EnglishLearning/Admin/Words", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateAdminWord = (
  id: number,
  payload: {
    tamilMeaning?: string;
    meaning?: string;
    partOfSpeech?: string;
    exampleSentence?: string;
    phonetic?: string;
    difficulty?: string;
    isActive?: boolean;
  }
) =>
  apiRequest<AdminVocabularyWord>(`/api/EnglishLearning/Admin/Words/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const retryAdminWordFetch = (id: number) =>
  apiRequest<AdminVocabularyWord>(`/api/EnglishLearning/Admin/Words/${id}/retry`, {
    method: "POST",
  });

export const deleteAdminWord = (id: number) =>
  apiRequest<{ success: boolean }>(`/api/EnglishLearning/Admin/Words/${id}`, {
    method: "DELETE",
  });

export const runDailyWordJob = () =>
  apiRequest<{ fetchedCount: number; batchDate: string; publishedWordsCount: number }>(
    "/api/EnglishLearning/Admin/RunJob",
    { method: "POST" }
  );

export const regenerateTodayBatch = () =>
  apiRequest<DailyBatchResponse>(
    "/api/EnglishLearning/Admin/RegenerateTodayBatch",
    { method: "POST" }
  );

export interface BulkWordImportItem {
  word: string;
  definition?: string;
  meaning?: string;
  tamilMeaning?: string;
  difficulty?: string;
}

export interface BulkWordImportResult {
  addedCount: number;
  skippedDuplicateCount: number;
  invalidCount: number;
}

export const bulkImportAdminWords = (
  items: BulkWordImportItem[],
  markAsCompleted = true
) =>
  apiRequest<BulkWordImportResult>("/api/EnglishLearning/Admin/Words/BulkImport", {
    method: "POST",
    body: JSON.stringify({ items, markAsCompleted }),
  });
