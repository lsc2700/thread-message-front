/*
  type: 'fix' | 'dynamic'
  path: string
  categories: 'cafe' | 'uriggiri' | 'studyroomCover' | 'studyCafe'

  'fix': 고정 => 고정 경로
  'dynamic': 동적 => 동적 경로 (ex. /storeMain/${pstore})

  KEY 예시: Main key: GOSCA_HOME, Sub key: GOSCA_MAIN

  1. STORE_INFO 객체는 스토어 정보를 정의하는 객체.
  2. STORE_PATH_CONFIG 객체는 STORE_INFO를 바탕으로 스토어 경로 설정을 정의하는 객체.
*/

export const STORE_NAMES = {
  GOSCA: '고스카'
} as const

export const EXTERNAL_LINK = {} as const

export const EXTERNAL_LINK_TEST = {} as const

export const USER_PATH_INFO = {
  USER_HOME: '/user/home',
  USER_SIGNIN: '/user/signin',
  USER_FINDPASSWORD: '/user/findpassword',
  USER_SIGNUP: '/user/signup',
  USER_COMMUNITY: '/user/community',
  USER_CHAT: '/user/chat',
  USER_MY: '/user/my'
}

export const ADMIN_PATH_INFO = {
  ADMIN_HOME: '/admin/home',
  ADMIN_SIGNIN: '/admin/signin',
  ADMIN_CHAT: '/admin/chat'
}
