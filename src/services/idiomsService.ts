import { apiRequest } from "./apiClient";

export interface IdiomPhrase {
  id: number;
  phrase: string;
  englishMeaning: string;
  tamilMeaning?: string;
  exampleSentence?: string;
  conversationUsage?: string;
  difficulty: string;
  isActive: boolean;
  publishedDate?: string;
}

export const getTodayIdiom = () =>
  apiRequest<IdiomPhrase | null>("/api/Idioms/Today");

export const getAllIdioms = (difficulty?: string) => {
  const qs = difficulty && difficulty !== "All" ? `?difficulty=${encodeURIComponent(difficulty)}` : "";
  return apiRequest<IdiomPhrase[]>(`/api/Idioms${qs}`);
};

export const getAdminIdioms = () =>
  apiRequest<IdiomPhrase[]>("/api/Idioms/Admin");

export const createIdiom = (payload: Omit<IdiomPhrase, "id">) =>
  apiRequest<IdiomPhrase>("/api/Idioms/Admin", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateIdiom = (id: number, payload: Omit<IdiomPhrase, "id">) =>
  apiRequest<IdiomPhrase>(`/api/Idioms/Admin/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteIdiom = (id: number) =>
  apiRequest<{ success: boolean }>(`/api/Idioms/Admin/${id}`, {
    method: "DELETE",
  });

export interface BulkIdiomImportItem {
  phrase: string;
  englishMeaning: string;
  tamilMeaning?: string;
  exampleSentence?: string;
  conversationUsage?: string;
  difficulty?: string;
}

export interface BulkIdiomImportResult {
  addedCount: number;
  skippedDuplicateCount: number;
  invalidCount: number;
}

export const bulkImportAdminIdioms = (items: BulkIdiomImportItem[]) =>
  apiRequest<BulkIdiomImportResult>("/api/Idioms/Admin/BulkImport", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
