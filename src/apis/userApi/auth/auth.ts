import {
  CommonApiResult,
  ILoginCheck,
  ILoginCheckRequest,
  ILoginStateResponse,
  SeparateStoreType
} from '@dataTypes/userAuthTypes'
import { instance } from '..'

// 회원정보 조회
export const getUserAuth = async (): Promise<
  ILoginStateResponse | CommonApiResult
> => {
  const response = await instance.get('/api/user/userinfo')
  return response.data
}

// 통합 id,pw 로그인 체크
export const loginCheck = async (
  data: ILoginCheckRequest
): Promise<ILoginCheck> => {
  // if (!data.pstore) {
  //   throw new Error('pstore is required')
  // }

  const response = await instance.post('/api/auth/login', data)
  return response.data
}

// 로그아웃
export const logout = async () => {
  const response = await instance.get('/api/auth/logout')
  return response.data
}

export const sendSMS = async (
  phoneInputVal: string | number,
  enrollyn: string,
  enroll: string,
  siteType: SeparateStoreType,
  pstore: string | undefined,
) => {
  const data = {
    uhpno: phoneInputVal,
    enrollyn: enrollyn, // 비밀번호찾기시 "Y"
    enroll: enroll, // 회원가입시 "Y"
    siteType: siteType,
    pstore: pstore,
  };

  if (!pstore) {
    throw new Error('sendSMS pstore is required');
  }

  const response = await instance.post('/api/auth/sendAuthcode', data);
  return response.data;
};

export const updatePstore = async (pstore: string) => {
  const response = await instance.get(`/api/user/update/pstore?pstore=${pstore}`);
  return response.data;
};