# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

**팀 할일 관리 앱 (Team Todo)** — 팀원들이 모바일에서 할일을 공유하고 협업하는 웹앱의 설계 단계 문서 모음입니다.

⚠️ **현재 상태:** 기획 & 설계 완료 단계. 실제 코드 구현은 아직 시작되지 않음.

---

## 핵심 기술 스택

최종 구현 예정 스택:
- **Frontend:** Next.js 14, React 18, TypeScript, Tailwind CSS
- **Database:** Supabase (PostgreSQL) + Realtime
- **Deployment:** Vercel
- **Testing:** Jest, React Testing Library
- **State Management:** React Context

---

## 문서 구조 & 읽기 순서

```
docs/
├── 01-requirements.md      # ✅ 핵심 요구사항 (기능, 데이터 모델, 비기능 요구사항)
├── 02-personas.md          # 사용자 페르소나 (3가지 사용자 타입)
├── 03-scenarios.md         # 주요 사용 시나리오 (3가지 핵심 flow)
├── 04-engagement.md        # 사용자 engagement 전략 (동기부여, UX)
├── 05-design.md            # UI/UX 디자인 (컬러, 컴포넌트, 레이아웃)
├── 06-architecture.md      # ⭐ 기술 아키텍처 (폴더구조, DB스키마, 데이터흐름, API)
└── 07-plan.md              # ⭐ 구현 계획 (7단계 마일스톤, 예상 시간)
```

**필독:** `06-architecture.md` → `07-plan.md` (구현 시작 전 반드시 읽을 것)

---

## 구현 시작 전 체크리스트

1. **아키텍처 이해**
   - 폴더 구조 (`src/app`, `src/components`, `src/contexts`, `src/hooks` 등)
   - 데이터 스키마 (5개 테이블: users, teams, team_members, tasks, activity_logs)
   - 3가지 Context: AuthContext, TaskContext, TeamContext

2. **기술 결정 사항**
   - DB: Supabase PostgreSQL (RLS 정책 포함)
   - Auth: Supabase Auth (초기는 공개 링크 기반, v2에서 개선)
   - Realtime: Supabase Realtime을 통한 팀 협업 동기화
   - State: React Context (Zustand 대신 간단하게 유지)

3. **MVP 스코프 (1시간 버전)**
   - M0: Next.js + Supabase 세팅 (30분)
   - M1: 홈 페이지 & 팀 ID 라우팅 (15분)
   - M2: 간단한 3컬럼 칸반 (15분)
   - 스타일/Realtime/고급 기능은 v2에서

---

## 주요 파일 설명 (구현 시)

### 데이터 모델
- **docs/06-architecture.md** — SQL 스키마 정의 (create table 쿼리)

### 폴더 구조
- `src/app/` — Next.js App Router (라우팅)
- `src/components/` — React 컴포넌트 (kanban, goal, stats 폴더로 정리)
- `src/contexts/` — 전역 상태 (AuthContext, TaskContext, TeamContext)
- `src/hooks/` — 커스텀 훅 (useTasks, useTeam, useRealtime)
- `src/lib/` — 유틸리티 (Supabase 클라이언트, API 함수)
- `src/types/` — TypeScript 타입 정의

### API 라우트
- `/api/teams` — 팀 CRUD
- `/api/tasks` — 할일 CRUD
- `/api/stats/*` — 통계 조회

---

## 마일스톤별 구현 가이드

### M0: 프로젝트 세팅
1. `create-next-app` + TypeScript + Tailwind 선택
2. Supabase 프로젝트 생성 (공개 API 키만 사용)
3. DB 테이블 생성 (docs/06-architecture.md의 SQL 참고)
4. `lib/supabase.ts` 작성 (클라이언트 초기화)
5. 환경변수: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### M1: 팀 접근
1. `app/page.tsx` — 팀 ID 입력 폼
2. `app/team/[id]/page.tsx` — 팀 대시보드 틀
3. Supabase에서 `teams` 테이블 조회

### M2: 칸반 보드
1. `contexts/TaskContext.tsx` — 기본 CRUD 로직
2. `app/team/[id]/page.tsx` — TaskContext 제공
3. 3컬럼 칸반 렌더링 (todo, in_progress, done)
4. 할일 추가/상태변경 버튼

---

## 개발 중 주의사항

- **TypeScript 에러는 무시 가능** — 1시간 MVP는 기능만 먼저
- **CSS는 최소화** — Tailwind 클래스 또는 인라인 스타일만 (디자인은 v2)
- **에러 처리 생략 가능** — 정상 케이스만 구현
- **RLS 정책은 나중에** — 초기에는 공개 DB 사용
- **테스트도 나중에** — M3 이후에 추가

---

## 완료 후 다음 단계 (v2)

- [ ] Supabase Realtime 구독 (`useRealtime.ts`)
- [ ] UI 완성 (디자인 시스템, Tailwind 스타일)
- [ ] 팀 멤버 초대 기능
- [ ] 통계 & 히스토리 대시보드
- [ ] 테스트 (Jest, React Testing Library)
- [ ] Vercel 배포 설정
- [ ] README 작성

---

## 참고 링크

- **요구사항:** docs/01-requirements.md (핵심 기능 목록)
- **아키텍처:** docs/06-architecture.md (DB 스키마, 폴더구조, API 설계)
- **구현 계획:** docs/07-plan.md (7단계 마일스톤, 예상 시간)
- **목업:** `mockups/` 폴더의 HTML 파일

---

## FAQ

**Q: 어디서부터 시작해야 하나요?**  
A: `docs/06-architecture.md`를 읽고 데이터 모델과 폴더 구조를 이해한 후, `docs/07-plan.md`의 M0부터 따라하면 됩니다.

**Q: Supabase 설정은 어떻게?**  
A: `docs/06-architecture.md`의 SQL 스키마를 Supabase 대시보드의 SQL Editor에 붙여넣고 실행하면 됩니다.

**Q: 배포는 언제?**  
A: M2 완료 후 v2 단계에서 진행합니다. M0~M2는 로컬 개발 환경에서만 테스트.

**Q: Realtime이 왜 v2에?**  
A: 1시간 MVP는 기본 기능만 하고, 새로고침으로 동기화해도 충분하기 때문입니다.

---

**마지막 업데이트:** 2026-07-03  
**상태:** 기획 완료, 구현 준비 중
