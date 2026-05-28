import axios, { AxiosInstance } from 'axios';

class APIClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: 'http://localhost:8080/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add interceptor to include JWT token
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle response errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  async ask(question: string) {
    const response = await this.client.post('/ask', { question });
    return response.data;
  }

  async getHistory() {
    const response = await this.client.get('/history');
    return response.data;
  }

  async saveQuiz(result: any) {
    const response = await this.client.post('/quiz/save', result);
    return response.data;
  }

  async generateQuiz(topic: string) {
    return this.quiz(topic);
  }

  async summarize(content: string) {
    const prompt = `Summarize these notes into key points:\n${content}`;
    return this.ask(prompt);
  }

  async getInterviewQuestions(topic: string) {
    const prompt = `Give top 10 interview questions with answers on ${topic}`;
    return this.ask(prompt);
  }

  async quiz(topic: string) {
    const response = await this.client.post('/quiz', { topic });
    return response.data;
  }

  // Study Session APIs
  async recordStudySession(subject: string, durationMinutes: number) {
    const response = await this.client.post('/study-sessions/record', {
      subject,
      durationMinutes,
    });
    return response.data;
  }

  async getWeeklyProgress() {
    const response = await this.client.get('/study-sessions/weekly');
    return response.data;
  }

  async getTodaySessions() {
    const response = await this.client.get('/study-sessions/today');
    return response.data;
  }

  async getAllSessions() {
    const response = await this.client.get('/study-sessions/all');
    return response.data;
  }

  async getTotalHours() {
    const response = await this.client.get('/study-sessions/total-hours');
    return response.data;
  }

  // Streak APIs
  async getStreakStatus() {
    const response = await this.client.get('/streak/status');
    return response.data;
  }

  async updateStreak() {
    const response = await this.client.post('/streak/update', {});
    return response.data;
  }

  // Daily Challenge APIs
  async initializeChallenges() {
    const response = await this.client.post('/challenges/init', {});
    return response.data;
  }

  async getTodaysChallenges() {
    const response = await this.client.get('/challenges/today');
    return response.data;
  }

  async completeChallenge(challengeId: number) {
    const response = await this.client.post(`/challenges/${challengeId}/complete`, {});
    return response.data;
  }

  async skipChallenge(challengeId: number) {
    const response = await this.client.post(`/challenges/${challengeId}/skip`, {});
    return response.data;
  }

  async getPomodoroConfig() {
    const response = await this.client.get('/challenges/pomodoro-config');
    return response.data;
  }

  async getChallengesByType(type: string) {
    const response = await this.client.get(`/challenges/type/${type}`);
    return response.data;
  }
}

export const apiClient = new APIClient();
