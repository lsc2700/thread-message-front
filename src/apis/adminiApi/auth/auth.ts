import { signInRequest } from '@/types/adminAuthTypes';
import { instance } from '..'

// 로그인 API
export const adminSignIn = async (data: signInRequest) => {
  const response = await instance.post(`/api/admin/auth/login`, data);
  return response.data;
};

// 로그아웃 API
export const adminSignOut = async () => {
  const response = await instance.get(`/api/admin/auth/logout`);
  return response.data;
};

// 로그인 상태 확인 API
export const getAdminLoginStatus = async () => {
  const response = await instance.get(`/api/admin/auth/info`);
  return response.data;
};
