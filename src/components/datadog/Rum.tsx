import { datadogRum } from '@datadog/browser-rum'
import { reactPlugin } from '@datadog/browser-rum-react'
import React from 'react'

function Rum({ children }: { children: React.ReactNode }) {
  datadogRum.init({
    applicationId: import.meta.env.VITE_DATADOG_RUM_APPLICATION_ID,
    clientToken: import.meta.env.VITE_DATADOG_RUM_CLIENT_TOKEN,
    site: 'datadoghq.com',
    service: 'gosca_face_recognition',
    env: import.meta.env.NODE_ENV,
    sessionSampleRate: 100,
    sessionReplaySampleRate: 100,
    defaultPrivacyLevel: 'mask-user-input',
    allowedTracingUrls: [
      'https://gauth.gosca.co.kr',
      /https:\/\/.*\.gosca\.co\.kr/,
      (url) => url.startsWith('https://gauth.gosca.co.kr')
    ],
    trackResources: true,
    trackLongTasks: true,
    trackUserInteractions: true,
    plugins: [reactPlugin({ router: false })]
  })

  return <>{children}</>
}

export default Rum
