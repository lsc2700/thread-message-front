// 소수점 3자리(밀리초)까지만 남기고, 타임존 없으면 로컬로 해석
const toDate = (input: Date | string | number): Date => {
  if (input instanceof Date) return input
  if (typeof input === 'number') return new Date(input)
  let s = String(input).trim()

  // 나노초 → 밀리초 3자리로 잘라내기 (있을 때만)
  s = s.replace(/(\.\d{3})\d+/, '$1')

  // 타임존 미지정이면(예: 끝이 Z/±HH:mm 아닌 경우) 로컬로 파싱됨.
  // 서버가 UTC라면 여기에 'Z'를 보태는 편이 더 안전:
  // if (!/[zZ]|[+\-]\d{2}:\d{2}$/.test(s)) s += 'Z'

  const d = new Date(s)
  return isNaN(d.getTime()) ? new Date(NaN) : d
}

export const formatTime = (value: Date | string | number): string => {
  const date = toDate(value)
  if (isNaN(date.getTime())) return '' // 파싱 실패 시 빈 문자열(또는 원본 반환)

  const now = new Date()
  let diff = now.getTime() - date.getTime()
  if (diff < 0) diff = 0 // 미래 시각 가드

  const MIN = 60 * 1000
  const HOUR = 60 * MIN
  const DAY = 24 * HOUR

  if (diff < MIN) return '방금 전'
  if (diff < HOUR) return `${Math.floor(diff / MIN)}분 전`
  if (diff < DAY) return `${Math.floor(diff / HOUR)}시간 전`
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)}일 전`

  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date)
}

export default formatTime