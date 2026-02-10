import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Auth Token Management ───
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('newsanchor_token', token);
  } else {
    delete api.defaults.headers.common['Authorization'];
    localStorage.removeItem('newsanchor_token');
  }
};

// Load token from localStorage on init
const savedToken = localStorage.getItem('newsanchor_token');
if (savedToken) {
  setAuthToken(savedToken);
}

// ─── Health ───
export const healthCheck = () => api.get('/health');

// ─── Authentication ───
export const signup = (name, email, password, interests) =>
  api.post('/auth/signup', { name, email, password, interests });

export const login = (email, password) =>
  api.post('/auth/login', { email, password });

export const getCurrentUser = () => api.get('/auth/me');

// ─── Users ───
export const createUser = (name, email) => api.post('/users', { name, email });
export const getUser = (id) => api.get(`/users/${id}`);
export const getUsers = () => api.get('/users');
export const setPreferences = (userId, preferences) =>
  api.post(`/users/${userId}/preferences`, { preferences });

// ─── Articles ───
export const getArticles = (params = {}) => api.get('/articles', { params });
export const ingestArticles = (articles) => api.post('/articles/ingest', { articles });

// ─── Summarize ───
export const summarizeText = (text, maxSentences = 3) =>
  api.post('/summarize', { text, max_sentences: maxSentences });

// ─── Stories ───
export const selectStories = (userId, articles = null) =>
  api.post('/stories/select', { user_id: userId, articles });

// ─── Search ───
export const semanticSearch = (query, topK = 5) =>
  api.post('/search', { query, top_k: topK });
export const ragSearch = (query, topK = 3) =>
  api.post('/search/rag', { query, top_k: topK });

// ─── Agents ───
export const factCheck = (claim, category) =>
  api.post('/agents/fact-check', { claim, category });
export const getWeather = (city) => api.get(`/agents/weather/${city}`);
export const runPipeline = (userId) =>
  api.post('/agents/pipeline', { user_id: userId });

// ─── Broadcast ───
export const generateBroadcast = (userId, query = null, timeframe = null) =>
  api.post('/broadcast/generate', { user_id: userId, query, timeframe });
export const getBroadcasts = (userId) =>
  api.get('/broadcast', { params: { user_id: userId } });
export const getBroadcast = (id) => api.get(`/broadcast/${id}`);

export default api;




