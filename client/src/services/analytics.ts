import { api } from './api';

export interface AnalyticsOverview {
  totalAnalyses: number;
  avgDurationMs: number;
  totalFiles: number;
  avgComplexity: number;
  totalDuplicates: number;
  totalRepos: number;
}

export interface AnalyticsTrend {
  date: string;
  avgComplexity: number;
  avgDurationMs: number;
  totalFiles: number;
}

export const getOverviewMetrics = async () => {
  const response = await api.get<{ success: boolean; data: AnalyticsOverview }>('/analytics/overview');
  return response.data;
};

export const getQualityTrends = async () => {
  const response = await api.get<{ success: boolean; data: AnalyticsTrend[] }>('/analytics/trends');
  return response.data;
};
