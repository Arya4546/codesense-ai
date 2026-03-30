import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor (Attach Token)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('codesense-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor (Handle Errors)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Example: handle unauthorized globally
    if (error.response?.status === 401) {
      localStorage.removeItem('codesense-token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API Calls
export const getRepoAnalyses = async (repoId: string, page = 1) => {
  const response = await api.get(`/repositories/${repoId}/analyses`, {
    params: { page },
  });
  return response.data;
};

export const getAnalysisById = async (analysisId: string) => {
  const response = await api.get(`/analyses/${analysisId}`);
  return response.data;
};

// --- Phase 10: Review System ---

export const getFileContent = async (analysisId: string, filename: string) => {
  const response = await api.get(`/analyses/${analysisId}/files/content`, {
    params: { filename }
  });
  return response.data;
};

export const getComments = async (analysisId: string, filename: string) => {
  const response = await api.get(`/analyses/${analysisId}/comments`, {
    params: { filename }
  });
  return response.data;
};

export const addComment = async (
  analysisId: string,
  filename: string,
  line: number,
  content: string,
  parentId?: string
) => {
  const response = await api.post(`/analyses/${analysisId}/comments`, {
    filename,
    line,
    content,
    parentId
  });
  return response.data;
};

export const resolveComment = async (analysisId: string, commentId: string) => {
  const response = await api.put(`/analyses/${analysisId}/comments/${commentId}/resolve`);
  return response.data;
};