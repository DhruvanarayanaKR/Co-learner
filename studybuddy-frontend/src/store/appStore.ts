import { create } from 'zustand';

export interface Message {
  id: string;
  type: 'user' | 'ai' | 'quiz';
  content: any;
  timestamp: Date;
}

export interface UserStats {
  questionsAsked: number;
  quizzesTaken: number;
  averageScore: number;
  topicsStudied: string[];
}

export interface StudyStats {
  weeklyHours: number;
  weeklyGoal: number;
  currentStreak: number;
  longestStreak: number;
  todayChallenges: any[];
  completedToday: string[];
}

interface AppStore {
  messages: Message[];
  addMessage: (message: Message) => void;
  clearMessages: () => void;
  userStats: UserStats;
  updateUserStats: (stats: Partial<UserStats>) => void;
  studyStats: StudyStats;
  updateStudyStats: (stats: Partial<StudyStats>) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  messages: [],
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  clearMessages: () => set({ messages: [] }),
  userStats: {
    questionsAsked: 0,
    quizzesTaken: 0,
    averageScore: 0,
    topicsStudied: [],
  },
  updateUserStats: (stats) =>
    set((state) => ({
      userStats: { ...state.userStats, ...stats },
    })),
  studyStats: {
    weeklyHours: 0,
    weeklyGoal: 25,
    currentStreak: 0,
    longestStreak: 0,
    todayChallenges: [],
    completedToday: [],
  },
  updateStudyStats: (stats) =>
    set((state) => ({
      studyStats: { ...state.studyStats, ...stats },
    })),
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
}));



