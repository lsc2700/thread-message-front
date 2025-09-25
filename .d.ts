declare module '*.png' {
  const value: any;
  export = value;
}

declare module '*.jpg' {
  const value: any;
  export = value;
}

declare module '*.jpeg' {
  const value: any;
  export = value;
}

declare module '*.svg' {
  const value: any;
  export = value;
}

declare module '*.gif' {
  const value: any;
  export = value;
}

declare module 'redux-logger';

declare module '*.wav' {
  const value: string;
  export default value;
}

declare module '*.mp3' {
  const value: string;
  export default value;
}

interface WhatapConfig {
  projectAccessKey: string;
  pcode: number;
  sampleRate: number;
  proxyBaseUrl: string;
}

interface WhatapBrowserAgent {
  config: WhatapConfig;
}

interface Window {
  WhatapBrowserAgent?: WhatapBrowserAgent;
  ReactNativeWebView?: any;
}

interface Window {
  kakao: any;
}

declare let ActiveXObject: {
  new (s: string): XMLHttpRequest;
};

declare global {
  interface Window {
    agentApproval: {
      KIS_ICApproval: any;
    };
  }
}
