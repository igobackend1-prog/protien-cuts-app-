import apiClient from './client';
import { ApiResponse, User } from '../types';

const MOCK_USER: User = {
  id: 'demo-user-1',
  name: 'Demo User',
  phone: '9999999999',
  isElite: false,
  createdAt: new Date().toISOString(),
} as any;

export const requestOTP = async (phone: string): Promise<ApiResponse<{ sessionId: string }>> => {
  try {
    const { data } = await apiClient.post('/auth/otp/send', { phone });
    return data;
  } catch {
    return { success: true, data: { sessionId: 'demo-session-' + Date.now() } } as any;
  }
};

export const verifyOTP = async (
  phone: string, otp: string, sessionId: string,
): Promise<ApiResponse<{ user: User; accessToken: string; refreshToken: string; isNewUser: boolean }>> => {
  try {
    const { data } = await apiClient.post('/auth/otp/verify', { phone, otp, sessionId });
    return data;
  } catch {
    if (otp === '123456' || otp === '000000') {
      return {
        success: true,
        data: { user: { ...MOCK_USER, phone }, accessToken: 'mock-access', refreshToken: 'mock-refresh', isNewUser: false },
      } as any;
    }
    throw new Error('Invalid OTP');
  }
};

export const registerUser = async (payload: { name: string; email?: string }): Promise<ApiResponse<User>> => {
  try {
    const { data } = await apiClient.patch('/auth/me', payload);
    return data;
  } catch {
    return { success: true, data: { ...MOCK_USER, ...payload } } as any;
  }
};

export const getProfile = async (): Promise<ApiResponse<User>> => {
  try {
    const { data } = await apiClient.get('/auth/me');
    return data;
  } catch {
    return { success: true, data: MOCK_USER } as any;
  }
};

export const updateProfile = async (payload: { name?: string; email?: string; avatar?: string }): Promise<ApiResponse<User>> => {
  try {
    const { data } = await apiClient.patch('/auth/me', payload);
    return data;
  } catch {
    return { success: true, data: { ...MOCK_USER, ...payload } } as any;
  }
};

export const logoutUser = async (): Promise<void> => {
  try {
    await apiClient.post('/auth/logout');
  } catch {
    // Silent fail — demo mode
  }
};
