export const getCookie = (name: string) => {
  const cookieString = document.cookie;
  const cookies = cookieString.split(';').map((cookie) => cookie.trim());
  for (const cookie of cookies) {
    const [cookieName, cookieValue] = cookie.split('=');

    if (cookieName === name) {
      return decodeURIComponent(cookieValue);
    }
  }
  return null;
};
