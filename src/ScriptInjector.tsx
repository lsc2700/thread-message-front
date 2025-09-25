import React, { useEffect } from 'react';

const ScriptInjector: React.FC = () => {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') {
      (function (
        w: Window & { [key: string]: any },
        h: Document,
        _a: string,
        t: string,
        a?: HTMLScriptElement | null,
        b?: Element | null,
      ) {
        const key = 'WhatapBrowserAgent';
        const projectAccessKey = import.meta.env.VITE_WHATAP_KEY || '';

        w[key] = w[key] || {
          config: {
            projectAccessKey: projectAccessKey,
            pcode: 43377,
            sampleRate: 100,
            proxyBaseUrl: 'https://rum-ap-northeast-2.whatap-browser-agent.io/',
          },
        };
        a = h.createElement(_a) as HTMLScriptElement;
        a.async = true;
        a.src = t;
        b = h.getElementsByTagName(_a)[0];
        if (b && b.parentNode) {
          b.parentNode.insertBefore(a, b);
        }
      })(
        window,
        document,
        'script',
        'https://repo.whatap-browser-agent.io/rum/prod/v1/whatap-browser-agent.js',
      );
    }
  }, []);

  return null; // This component doesn't need to render anything
};

export default ScriptInjector;
