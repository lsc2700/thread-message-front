
// 수만휘 등원 요청
export interface openSumanhuiRequestData {
  pstore: string | undefined,
  pin: number,
}
// 수만휘 등원 응답
export interface openSumanhuiResponseData {
  rt: boolean,
  msg?: string,
  uname?: string,
  corcurrentTime?: string
}

// 수만휘 퇴실 요청
export interface closeSumanhuiRequestData {
  pstore: string | undefined,
  pin: number,
  exitYN: string,
}

// 수만휘 퇴실 응답
export interface closeSumanhuiResponseData {
  rt: boolean,
  msg?: string
}

// 수만휘 외출 요청
export interface outSumanhuiRequestData {
  pstore: string | undefined,
  pin: number,
  exitYN: string
}

// 수만휘 외출 응답
export interface outSumanhuiResponseData {
  rt: boolean,
  msg?: string
}

// 수만휘 복귀 요청
export interface returnSumanhuiRequestData {
  pstore: string | undefined,
  pin: number,
}

// 수만휘 복귀 응답
export interface returnSumanhuiResponseData {
    rt: boolean,
    msg?: string,
    uname?: string,
    corcurrentTime?: string
}