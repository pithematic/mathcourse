import apiClient from './client';

export interface Module {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  sortOrder: number;
  _count?: {
    sessions: number;
  };
  sessions?: Session[];
}

export interface Session {
  id: string;
  moduleId: string;
  title: string;
  subtitle: string | null;
  keyPoints: string[] | null;
  videoStorageKey: string | null;
  videoUrl: string | null;
  videoDuration: number | null;
  difficulty: number;
  isFree: boolean;
  sortOrder: number;
  module?: {
    id: string;
    name: string;
    color: string | null;
  };
  questions?: Question[];
  _count?: {
    questions: number;
  };
}

export interface Question {
  id: string;
  sessionId: string;
  externalId: string | null;
  type: 'single_choice' | 'multiple_choice' | 'fill_blank';
  stemHtml: string;
  optionsJson: Record<string, string> | null;
  answerJson?: string | string[];
  explanationHtml: string | null;
  difficulty: number | null;
  tags: string[];
  sortOrder: number;
}

export interface CheckAnswerResult {
  isCorrect: boolean;
  correctAnswer: string | string[];
  explanation: string | null;
}

export const coursesApi = {
  getModules: () => apiClient.get<Module[]>('/modules').then((res) => res.data),

  getModule: (id: string) =>
    apiClient.get<Module>(`/modules/${id}`).then((res) => res.data),

  getSessions: (moduleId?: string) =>
    apiClient
      .get<Session[]>('/sessions', { params: moduleId ? { moduleId } : {} })
      .then((res) => res.data),

  getOutline: () =>
    apiClient.get<Module[]>('/sessions/outline').then((res) => res.data),

  getSession: (id: string) =>
    apiClient.get<Session>(`/sessions/${id}`).then((res) => res.data),

  getQuestionsBySession: (sessionId: string) =>
    apiClient
      .get<Question[]>(`/questions/session/${sessionId}`)
      .then((res) => res.data),

  checkAnswer: (questionId: string, answer: unknown) =>
    apiClient
      .post<CheckAnswerResult>(`/questions/${questionId}/check`, { answer })
      .then((res) => res.data),
};
