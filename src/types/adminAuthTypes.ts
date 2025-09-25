export interface signInResponse {
  rt: boolean;
  aid: number; // 관리자 pk
  apstore: string; // 관리자 지점
  data: signInData | null;
}

export interface signInData {
  aid: number;
  uname: string; // 관리자 이름
  uhpno: string; // 관리자 휴대폰 번호
  uadmincheck: "1" | "2"; // 관리자 여부 [1:사용자|2:관리자]
  authority: "S" | "A" | "G"; // 관리자 권한 [S:모든지점,A:해당지점,G:해당지점 및 gstore]
  siteType: "G" | "M" | "W"; // G: 고스카, M: 메가스터디, W: 우리끼리
  pstore: string; // 관리자 지점
  storetbl_id: number; // 관리자 지점 pk
  gstore: string; // 해당 pstore의 gstore
  useyn: "Y" | "N"; // 관리자 계정 사용 여부
  smssendyn: "Y" | "N"; // SMS발송 점주번호 사용여부
}

export interface signInRequest {
  uhpno: string; // 회원 휴대폰 번호 (required)
  upwd: string; // 회원 비밀번호 (required)
  pstore?: string; // (optional)
}

export interface signOutResponse {
  rt: boolean;
  msg: string;
}