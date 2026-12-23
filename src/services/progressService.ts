import { apiRequest } from "./apiClient";

export interface BadgeItem {
  id: number;
  name: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  earnedAt?: string;
}

export interface UserGamificationStats {
  userId: string;
  name: string;
  email: string;
  role: string;
  createdDate: string;
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  currentStreakStartDate?: string;
  longestStreakStartDate?: string;
  longestStreakEndDate?: string;
  lastLearningDate?: string;
  completedActivityToday: boolean;
  learnedWordsCount: number;
  gamesPlayedCount: number;
  badges: BadgeItem[];
}

export interface LearningActivityResponse {
  pointsEarned: number;
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  streakIncrementedToday: boolean;
  newBadgesUnlocked: string[];
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  badgeCount: number;
}

export const getUserProgressStats = () =>
  apiRequest<UserGamificationStats>("/api/Progress/Stats");

export const completeLearningActivity = (activityType: string, points = 10) =>
  apiRequest<LearningActivityResponse>("/api/Progress/CompleteActivity", {
    method: "POST",
    body: JSON.stringify({ activityType, points }),
  });

export const getLeaderboard = (top = 50) =>
  apiRequest<LeaderboardEntry[]>(`/api/Progress/Leaderboard?top=${top}`);

export const updateUserProfile = (name: string) =>
  apiRequest<{ success: boolean; name: string }>("/api/Progress/Profile", {
    method: "PUT",
    body: JSON.stringify({ name }),
  });
