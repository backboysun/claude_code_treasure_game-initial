export interface AuthUser {
  username: string;
  token: string;
}

export interface ScoreEntry {
  score: number;
  played_at: string;
}

export interface LeaderboardEntry {
  username: string;
  best_score: number;
  games_played: number;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Request failed');
  return data as T;
}

export async function signup(username: string, password: string): Promise<AuthUser> {
  return request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function signin(username: string, password: string): Promise<AuthUser> {
  return request('/auth/signin', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function saveScore(score: number): Promise<void> {
  await request('/scores', { method: 'POST', body: JSON.stringify({ score }) });
}

export async function getScores(): Promise<ScoreEntry[]> {
  return request('/scores');
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  return request('/scores/leaderboard');
}
