const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

export interface User {
  id: string;
  name: string;
  email: string;
  skillsOffered: string[];
  skillsWanted: string[];
  bio?: string;
  headline?: string;
  education?: string;
  experience?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  averageRating?: number;
  totalReviews?: number;
  dailySwaps?: number;
  lastSwapDate: Date;
  failedLoginAttempts: number;
  lockoutUntil: Date | null;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SwapRequest {
  id: string;
  sender?: User;
  receiver?: User;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

export async function signup(name: string, email: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Signup failed');
  }

  const data = await res.json();
  localStorage.setItem('token', data.token);
  return data;
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Login failed');
  }

  const data = await res.json();
  localStorage.setItem('token', data.token);
  return data;
}

export function logout() {
  localStorage.removeItem('token');
}

export async function getProfile(): Promise<User> {
  const res = await fetch(`${API_URL}/api/user/profile`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error('Failed to fetch profile');
  }

  const data = await res.json();
  return data.user;
}

export async function updateProfile(data: {
  name?: string;
  skillsOffered?: string[];
  skillsWanted?: string[];
  bio?: string;
  headline?: string;
  education?: string;
  experience?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  avatar?: string;
}): Promise<User> {
  const res = await fetch(`${API_URL}/api/user/profile`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error('Failed to update profile');
  }

  const result = await res.json();
  return result.user;
}

export async function getMatches(): Promise<User[]> {
  const res = await fetch(`${API_URL}/api/user/matches`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error('Failed to fetch matches');
  }

  const data = await res.json();
  return data.matches;
}

export async function createSwapRequest(receiverId: string) {
  const res = await fetch(`${API_URL}/api/swap-requests/create`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ receiverId }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to create swap request');
  }

  return await res.json();
}

export async function getSwapRequests(): Promise<{
  sent: SwapRequest[];
  received: SwapRequest[];
}> {
  const res = await fetch(`${API_URL}/api/swap-requests/list`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error('Failed to fetch swap requests');
  }

  return await res.json();
}

export async function updateSwapRequest(
  requestId: string,
  status: 'accepted' | 'rejected'
) {
  const res = await fetch(`${API_URL}/api/swap-requests/update`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ requestId, status }),
  });

  if (!res.ok) {
    throw new Error('Failed to update swap request');
  }

  return await res.json();
}

export async function getUserById(id: string): Promise<User> {
  const res = await fetch(`${API_URL}/api/user/${id}`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error('Failed to fetch user');
  }

  const data = await res.json();
  return data.user;
}
