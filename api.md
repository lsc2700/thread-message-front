Chat API & WebSocket 사용법
모든 API는 https://chat.gosca.co.kr Gateway를 통해 호출
기존의 gosca.co.kr 에서 sub domain 방식을 사용해 chat.gosca.co.kr 사용 가능하게 추가
demo 버전이라 실 서비스에 맞춰 개선 할 부분 多
api endpoint 수정 必
(chat-service → /chat/**)

1. 채팅방 API 
채팅방 생성
URL : POST /chat/api/chatrooms
Request Body (ChatRoomCreateRequestDto)
{
  "storeId": 101,            // 어떤 상점/대상과 연관된 채팅방인지
  "createdBy": "USER",       // USER or ADMIN or GROUP_ADMIN, MASTER (enum: CreatedBy)
  "aiOnly": false            // true면 AI 답변 전용 채팅방
}
Response (예시):
{
  "id": "64fa1b2c9aef...",             //mongodb의 자동 id 생성 로직으로 생성된 고유 id
  "storeId": 101,
  "createdBy": "USER",
  "aiOnly": false,
  "createdAt": "2025-08-20T09:30:00"
}
모든 채팅방 조회
추후 사용자의 권한 (id, role)에 따라 조회 할 수 있게 수정 必
URL : GET /chat/api/chatrooms
Response (예시):
[
  {
    "id": "q9sa1500b04a1ca...",
    "storeId": 1,
    "createdBy": "USER",
    "status": "OPEN",
    "createdAt": "2025-08-20T07:51:24.764",
    "closedAt": null,
    "aiOnly": false
  },
  {
    "id": "68a4284c0b04a17c...",
    "storeId": 1,
    "createdBy": "GROUP_ADMIN",
    "status": "CLOSE",
    "createdAt": "2025-08-19T07:31:24.764",
    "closedAt": "2025-08-21T13:31:24.764",
    "aiOnly": false
  }
]
2. 메시지 조회 API
특정 채팅방 메시지 조회
URL : GET /api/chatrooms/{chatRoomId}/messages
예시 요청:
GET /api/chatrooms/64fa1b2c9aef/messages
Response (예시):
[
    {
        "id": "68a4284c0b04a17c...",
        "chatRoomId": "1",
        "senderType": "USER",
        "senderId": 123,
        "content": "안녕!",
        "createdAt": "2025-08-19T12:00:32.567"
    },
    {
        "id": "68a4284c0b04a17c...",
        "chatRoomId": "1",
        "senderType": "USER",
        "senderId": 123,
        "content": "안녕!",
        "createdAt": "2025-08-19T12:00:41.07"
    },
    {
        "id": "68a4284c0b04a17c...",
        "chatRoomId": "1",
        "senderType": "USER",
        "senderId": 123,
        "content": "안녕!",
        "createdAt": "2025-08-19T12:00:50.621"
    },
    {
        "id": "68a4284c0b04a17c...",
        "chatRoomId": "1",
        "senderType": "USER",
        "senderId": 13,
        "content": "반가워!",
        "createdAt": "2025-08-19T12:01:22.906"
    },
    {
        "id": "68a4284c0b04a17c...",
        "chatRoomId": "1",
        "senderType": "USER",
        "senderId": 13,
        "content": "반가워!",
        "createdAt": "2025-08-19T12:02:12.505"
    },
    {
        "id": "68a4284c0b04a17c...",
        "chatRoomId": "1",
        "senderType": "USER",
        "senderId": 13,
        "content": "반워!",
        "createdAt": "2025-08-19T12:02:18.593"
    },
    {
        "id": "68a4284c0b04a17c...",
        "chatRoomId": "1",
        "senderType": "USER",
        "senderId": 13,
        "content": "반워!",
        "createdAt": "2025-08-19T12:02:26.334"
    },
    {
        "id": "68a4284c0b04a17c...",
        "chatRoomId": "1",
        "senderType": "USER",
        "senderId": 13,
        "content": "반ㅁㅁ워!",
        "createdAt": "2025-08-19T12:02:30.503"
    },
    {
        "id": "68a4284c0b04a17c...",
        "chatRoomId": "1",
        "senderType": "USER",
        "senderId": 1311,
        "content": "응ㅁ워!",
        "createdAt": "2025-08-19T12:03:09.527"
    }
]
3. WebSocket (STOMP)
연결 엔드포인트
URL : wss://chat.gosca.co.kr/ws/gosca/ws/chat
메시지 전송 (send)
Destination : /gosca/chat/send
Payload (ChatMessageRequestDto)
{
  "chatRoomId": "64fa1b2c9aef...",
  "senderType": "USER",      // USER, ADMIN, GROUP_ADMIN, MASTER, AI
  "senderId": 1,
  "content": "이거 재고 있나요?"
}
createdAt 은 서버에서 자동 세팅됨
메시지 수신 (subscribe)
Destination : /gosca/topic/room/{chatRoomId}
예시: "/gosca/topic/room/64fa1b2c9aef..."
수신 메시지 (ChatMessageRequestDto, 예시):
{
  "chatRoomId": "64fa1b2c9aef...",
  "senderType": "USER",      // USER, ADMIN, GROUP_ADMIN, MASTER, AI
  "senderId": 1,
  "content": "이거 재고 있나요?"
  "createdAt":"2025-08-20T00:41:58.976756845"
}

## API Gateway 구조 변경사항

### 기존 문제점
- 기존: `https://apis.gosca-1.co.kr/chat/api/chatrooms` 직접 호출
- 문제: Network Error 발생, API 엔드포인트 불일치

### 새로운 구조
- **API Gateway**: `https://chat.gosca.co.kr`
- **채팅 API 전용 인스턴스**: `src/apis/reactApi/ChatApi/chatIndex.ts`
- **모든 채팅 API 호출**: Gateway를 통해 통합 관리

### 사용법
```typescript
// 기존 방식 (제거됨)
import instance from '../index'
const response = await instance.get('/chat/api/chatrooms')

// 새로운 방식
import chatInstance from './chatIndex'
const response = await chatInstance.get('/chat/api/chatrooms')
```

### 장점
1. **통합 관리**: 모든 채팅 API를 하나의 Gateway에서 관리
2. **에러 해결**: Network Error 문제 해결
3. **일관성**: API 엔드포인트 구조 통일
4. **유지보수**: API 변경 시 한 곳에서만 수정

### 파일 구조
```
src/apis/reactApi/ChatApi/
├── chatIndex.ts          # 채팅 API 전용 인스턴스
├── userChatApi.ts        # 사용자 채팅 API (수정됨)
└── adminChatApi.ts       # 관리자 채팅 API (수정됨)
```

## 라우팅 구조

### 채팅 관련 라우트
- **사용자 채팅**: `/threadedmessage/chat/user/:storeId`
  - 예: `/threadedmessage/chat/user/101` (101번 상점의 사용자 채팅)
- **관리자 채팅**: `/threadedmessage/chat/admin/:storeId`
  - 예: `/threadedmessage/chat/admin/101` (101번 상점의 관리자 채팅)

### 기존 Thread System 라우트
- **사용자**: `/threadedmessage/user`
- **관리자**: `/threadedmessage/admin`
- **와글와글**: `/threadedmessage/wagle`
- **1:1 문의**: `/threadedmessage/onebyone`
- **상점별 커뮤니티**: `/threadedmessage/store/:storeId`
- **마스터 관리자**: `/threadedmessage/masteradmin`

### 라우팅 문제 해결
- **기존 문제**: `No routes matched location "/threadedmessage/chat/user/101"`
- **해결 방법**: 새로운 채팅 라우트 추가 및 래퍼 컴포넌트로 URL 파라미터 처리

http://localhost:3000/threadedmessage/chat/user/101