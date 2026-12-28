import { apiRequest } from "./apiClient";
import type { LearningActivityResponse } from "./progressService";

export type KnowledgeCategory =
  | "DailyQuote"
  | "GeneralKnowledge"
  | "InterestingFact";

export interface DailyKnowledgeItem {
  id: number;
  title: string;
  content: string;
  category: KnowledgeCategory;
  publishedDate?: string;
  isActive: boolean;
}

export const getTodayKnowledge = () =>
  apiRequest<DailyKnowledgeItem[]>("/api/DailyKnowledge/Today");

export const getAllKnowledge = (category?: string) => {
  const qs = category && category !== "All" ? `?category=${encodeURIComponent(category)}` : "";
  return apiRequest<DailyKnowledgeItem[]>(`/api/DailyKnowledge${qs}`);
};

export const markKnowledgeRead = (id: number) =>
  apiRequest<{ success: boolean; progress: LearningActivityResponse }>(
    `/api/DailyKnowledge/${id}/read`,
    { method: "POST" }
  );

export const getAdminKnowledge = () =>
  apiRequest<DailyKnowledgeItem[]>("/api/DailyKnowledge/Admin");

export const createKnowledgeItem = (payload: Omit<DailyKnowledgeItem, "id">) =>
  apiRequest<DailyKnowledgeItem>("/api/DailyKnowledge/Admin", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateKnowledgeItem = (id: number, payload: Omit<DailyKnowledgeItem, "id">) =>
  apiRequest<DailyKnowledgeItem>(`/api/DailyKnowledge/Admin/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteKnowledgeItem = (id: number) =>
  apiRequest<{ success: boolean }>(`/api/DailyKnowledge/Admin/${id}`, {
    method: "DELETE",
  });

export const syncTodayKnowledge = () =>
  apiRequest<{ date: string; syncedCount: number }>("/api/DailyKnowledge/Admin/Sync", {
    method: "POST",
  });
