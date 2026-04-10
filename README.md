# FitAI

AI 기반 개인 맞춤형 피트니스 플랫폼

## 프로젝트 구조

```
fitai/
├── mobile/     React Native (Expo) 모바일 앱
├── web/        Next.js 어드민 웹
└── README.md
```

## Mobile App

AI가 사용자의 목표·체력 수준에 맞춰 운동 루틴을 생성하고, 소셜 커뮤니티에서 운동을 공유하는 피트니스 앱

### 기술 스택
- **React Native** + **Expo Router** (TypeScript)
- **Firebase** (Auth, Firestore, Storage)
- **OpenAI API** (GPT-4o-mini) — AI 루틴 생성
- **ExerciseDB API** — 운동 GIF/이미지

### 주요 기능
- AI 개인 맞춤 운동 루틴 생성
- 운동 세션 기록 (세트/무게/횟수)
- 운동 기록 캘린더 & 진행 분석 차트
- 소셜 커뮤니티 (게시글, 댓글, 좋아요, 팔로우)
- 실시간 알림 시스템
- 운동 라이브러리 (ExerciseDB 연동)

### 실행
```bash
cd mobile
npm install
npm run ios     # iOS
npm run android # Android
```

## Web Admin

FitAI 서비스 관리를 위한 어드민 대시보드

### 기술 스택
- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS**

### 실행
```bash
cd web
npm install
npm run dev
```
