// 플랫폼을 정의하기 위한 타입
type Platform = 'mobile' | 'pc';

// User-Agent 문자열을 입력으로 받을 수 있는 함수
export const isMobile = (ua: string = window.navigator.userAgent): Platform => {
  // User-Agent를 소문자로 변환
  ua = ua.toLowerCase();

  // 플랫폼을 식별하기 위한 정규식 패턴 배열
  const platformPatterns: RegExp[] = [
    /ipad/,
    /ipod/,
    /windows phone/,
    /iphone/,
    /kindle/,
    /silk/,
    /android/,
    /win/,
    /mac/,
    /linux/,
    /cros/,
    /playbook/,
    /bb/,
    /blackberry/,
  ];

  // 매칭된 플랫폼 문자열을 저장할 변수
  let matchedPlatform: string | undefined;

  // 정규식 패턴 배열을 순회하며 매칭된 플랫폼을 찾는다
  for (const pattern of platformPatterns) {
    const match = pattern.exec(ua);
    if (match) {
      matchedPlatform = match[0];
      break;
    }
  }

  // 기본 플랫폼을 PC로 설정
  let userPlatform: Platform = 'pc';

  // 매칭된 플랫폼에 따라 사용자 플랫폼을 설정
  if (matchedPlatform) {
    switch (matchedPlatform) {
      case 'android':
      case 'ipad':
      case 'iphone':
      case 'ipod':
      case 'kindle':
      case 'playbook':
      case 'silk':
      case 'windows phone':
      case 'bb':
      case 'blackberry':
        userPlatform = 'mobile';
        break;
      case 'cros':
      case 'mac':
      case 'linux':
      case 'win':
        userPlatform = 'pc';
        break;
    }
  }

  return userPlatform;
};
