import { apiRequest } from "./apiClient";
import type { LearningActivityResponse } from "./progressService";

export interface LetterLesson {
  id: number;
  letter: string;
  pronunciation: string;
  exampleWords: string;
  explanation: string;
  activityPrompt?: string;
  activityAnswer?: string;
  publishedDate?: string;
  displayOrder: number;
  isActive: boolean;
}

export const getTodayLetter = () =>
  apiRequest<LetterLesson | null>("/api/Letters/Today");

export const getAllLetters = () =>
  apiRequest<LetterLesson[]>("/api/Letters");

export const completeLetterActivity = (id: number, answer?: string) =>
  apiRequest<{ correct: boolean; message: string; progress?: LearningActivityResponse }>(
    `/api/Letters/${id}/complete`,
    {
      method: "POST",
      body: JSON.stringify({ answer }),
    }
  );

export const getAdminLetters = () =>
  apiRequest<LetterLesson[]>("/api/Letters/Admin");

export const createLetterLesson = (payload: Omit<LetterLesson, "id">) =>
  apiRequest<LetterLesson>("/api/Letters/Admin", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateLetterLesson = (id: number, payload: Omit<LetterLesson, "id">) =>
  apiRequest<LetterLesson>(`/api/Letters/Admin/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteLetterLesson = (id: number) =>
  apiRequest<{ success: boolean }>(`/api/Letters/Admin/${id}`, {
    method: "DELETE",
  });
