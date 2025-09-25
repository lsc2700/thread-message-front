export type YNType = 'Y' | 'N';
export type SeparateStoreType = 'W' | 'G' | 'M';

export interface UserInfo {
  ubird: string; // 생년월일
  uname: string; // 사용자 이름
  parentsmsgyn: YNType; // 부모 메시지 수신 여부
  usex: string; // 성별
  parentsnumber: string; // 부모 연락처
  uid: number;
  uhpno: string; // 휴대폰 번호
}

export interface ILoginState {
  pstore: string;
  uname?: string;
  gstore?: string;
  apstore?: string;
  info?: UserInfo;
  siteType: SeparateStoreType;
  aid?: number;
  uid?: number;
}

export interface ILoginStateResponse {
  rt: boolean;
  data: ILoginState | null;
}

export interface ILoginCheckRequest {
  siteType?: SeparateStoreType;
  gstore: string | undefined;
  kioskyn: YNType;
  loginid: string | number;
  deviceyn?: undefined;
  pstore: string | undefined;
  upwd: string | number;
}

export interface ILoginCheck {
  rt: boolean;
  uid: number;
  pstore: string;
  code?: string; // 비밀번호 변경 필요
  msg?: string;
}

export interface CommonApiResult {
  code?: string;
  msg?: string;
  rt: boolean;
  uid?: number;
}
