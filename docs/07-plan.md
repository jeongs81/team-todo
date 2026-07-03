# Phase 7: 구현 계획 (Implementation Plan)

## 개요

- **예산:** 1시간 (MVP 버전)
- **목표:** A + B (기본 인프라 + 팀 접근 + 간단한 칸반)
- **범위:** 최소 필수 기능만, UI는 간단히

---

## 마일스톤 계획 (1시간 MVP)

**전략:** 최소 기능 + 빠른 구현 + 스타일 최소화

### M0: 프로젝트 세팅 (30분)

**목표:** Next.js + Supabase 최소 연결

**할 일 (빠르게):**
- [ ] Next.js 14 프로젝트 생성 (create-next-app)
- [ ] Supabase 프로젝트 생성
- [ ] Supabase 테이블 3개 생성: teams, team_members, tasks
- [ ] Supabase 클라이언트 초기화 (`lib/supabase.ts`)
- [ ] 환경 변수 설정 (NEXT_PUBLIC_SUPABASE_URL, KEY)
- [ ] 기본 레이아웃 (`app/layout.tsx`)

**스킵 (v2로):**
- TypeScript 컨파일 에러는 무시
- Tailwind CSS 대신 인라인 스타일
- RLS 정책은 나중에

**검증:**
- [ ] `npm run dev` 실행 성공
- [ ] Supabase 대시보드에 테이블 3개 보임

**⏱️ 예상 시간:** 30분

---

### M1: 홈 페이지 & 팀 접근 (15분)

**목표:** 팀 ID로 팀 대시보드 진입 (UI 최소)

**할 일 (극도로 간단히):**
- [ ] 홈 페이지 (`app/page.tsx`) — 팀 ID 입력 폼만
- [ ] 팀 ID 검증 후 `/team/[id]`로 라우팅
- [ ] 팀 정보 조회 API 호출

**컴포넌트:**
- [ ] `app/page.tsx` (입력폼 + 라우팅)
- [ ] `app/team/[id]/page.tsx` (팀 대시보드 틀)

**스킵:**
- 에러 메시지 없이, 단순히 라우팅만
- 스타일은 기본 HTML만

**검증:**
- [ ] 팀 ID 입력 → `/team/abc123` 이동 가능
- [ ] Supabase에서 팀 데이터 조회 성공

**⏱️ 예상 시간:** 15분

---

### M2: 간단한 칸반 보드 (15분)

**목표:** 3컬럼 칸반 + 할일 추가/완료만

**할 일 (극도로 간단히):**
- [ ] TaskContext 생성 (상태만, 기능 최소)
- [ ] 칸반 보드 3컬럼 (TODO, DOING, DONE) — 텍스트 출력만
- [ ] 할일 추가 폼 (입력 + 저장 버튼)
- [ ] 상태 변경 버튼 (move to DOING, move to DONE)
- [ ] Supabase에 저장/조회

**컴포넌트:**
- [ ] `app/team/[id]/page.tsx` (칸반 렌더링)
- [ ] `contexts/TaskContext.tsx` (기본 CRUD)

**스킵:**
- 드래그 앤 드롭
- 애니메이션
- 스타일 (기본 HTML만)
- Realtime 동기화

**검증:**
- [ ] 할일 추가 → Supabase 저장 확인
- [ ] 상태 변경 → 다른 컬럼으로 이동 확인
- [ ] 새로고침 후 데이터 유지

**⏱️ 예상 시간:** 15분

---

## 총 예상 시간

**M0 + M1 + M2 = 30분 + 15분 + 15분 = 60분 (1시간)** ✅

---

### 완료 후 (v2에서 추가할 것)
- [ ] Realtime 동기화
- [ ] Playful 디자인 & 스타일
- [ ] 팀 멤버 초대
- [ ] 통계 & 대시보드
- [ ] 마감일, 우선순위 등 고급 기능

**목표:** 할일 추가, 상태 변경, 삭제가 가능한 칸반 보드

**할 일:**
- [ ] TaskContext 생성
- [ ] 할일 추가 폼 UI
- [ ] 칸반 보드 UI (할일/진행/완료 3컬럼)
- [ ] 할일 카드 컴포넌트
- [ ] 할일 CRUD (Create, Read, Update, Delete)
- [ ] 상태 변경 (드래그 또는 버튼)
- [ ] 할일 필터링 (상태별)

**컴포넌트:**
- [ ] `components/kanban/KanbanBoard.tsx`
- [ ] `components/kanban/KanbanColumn.tsx`
- [ ] `components/kanban/TaskCard.tsx`
- [ ] `components/kanban/TaskForm.tsx`
- [ ] `contexts/TaskContext.tsx`
- [ ] `hooks/useTasks.ts`

**데이터베이스:**
- [ ] tasks 테이블 CRUD 작동 확인
- [ ] 팀별 할일 필터링 작동

**검증:**
- [ ] 할일 추가 후 보드에 나타남
- [ ] 상태 변경 후 해당 컬럼으로 이동
- [ ] 할일 삭제 후 보드에서 사라짐
- [ ] 팀 전환 후 다른 팀의 할일 표시
- [ ] 새로고침 후에도 데이터 유지

**예상 시간:** 2~3시간

---

### M4: Realtime 동기화 (1.5~2시간)

**목표:** 한 팀원이 할일을 추가하면 다른 팀원이 즉시 봄

**할 일:**
- [ ] Supabase Realtime 구독 설정
- [ ] TaskContext에 Realtime 로직 추가
- [ ] 할일 변경 시 즉시 UI 업데이트
- [ ] 연결 오류 처리 (재연결 로직)
- [ ] 완료 애니메이션 추가

**훅:**
- [ ] `hooks/useRealtime.ts`

**검증:**
- [ ] 두 개 브라우저 창에서 동일 팀 접속
- [ ] 한쪽에서 할일 추가 → 다른 쪽에 즉시 반영
- [ ] 상태 변경 즉시 반영
- [ ] 할일 삭제 즉시 반영
- [ ] 네트워크 끊김 후 재연결 시 동기화

**예상 시간:** 1.5~2시간

---

### M5: UI 완성 & 반응형 (1.5~2시간)

**목표:** Playful 디자인 완성, 모든 화면이 모바일/태블릿/데스크톱에서 작동

**할 일:**
- [ ] 헤더 UI 완성 (사용자 프로필, 로그아웃)
- [ ] 팀 목표 섹션 UI
- [ ] 진행률 바 UI
- [ ] 통계 패널 UI (기본: 완료 개수, 진행 중, 할일 수)
- [ ] 모달 & 확인 대화 UI
- [ ] 모바일 반응형 (320px+)
- [ ] 호버 & 인터랙션 효과
- [ ] 로딩 상태 표시
- [ ] 에러 메시지 표시

**컴포넌트:**
- [ ] `components/layout/Header.tsx`
- [ ] `components/goal/GoalSection.tsx`
- [ ] `components/goal/ProgressBar.tsx`
- [ ] `components/stats/StatsPanel.tsx`
- [ ] `components/common/Button.tsx`
- [ ] `components/common/LoadingSpinner.tsx`

**검증:**
- [ ] 데스크톱 (1024px+)에서 3컬럼 칸반 정상 표시
- [ ] 태블릿 (768px~1024px)에서 2컬럼 또는 스크롤 가능
- [ ] 모바일 (320px~768px)에서 1컬럼 & 좌우 스크롤 또는 스택
- [ ] 모든 버튼 & 입력이 터치 크기 (44px+)
- [ ] 다크 배경에 파스텔 색상 카드가 잘 보임

**예상 시간:** 1.5~2시간

---

### M6: 테스트 & 배포 (1~2시간)

**목표:** 버그 없이, 전 기능이 작동하며, 배포 가능

**할 일:**
- [ ] 수동 테스트 (전체 flow)
  - [ ] 회원가입 → 팀 생성 → 팀원 초대 → 할일 추가 → 상태 변경 → 완료
  - [ ] 모바일에서 동일 flow 테스트
  - [ ] 마감일 지난 할일 확인
  - [ ] 마감일 임박 할일 확인

- [ ] 자동 테스트 (주요 기능)
  - [ ] AuthContext 테스트
  - [ ] TaskContext 테스트
  - [ ] KanbanBoard 컴포넌트 테스트

- [ ] 성능 최적화
  - [ ] 불필요한 리렌더링 제거
  - [ ] 이미지 최적화
  - [ ] 번들 크기 확인

- [ ] Vercel 배포
  - [ ] 환경 변수 설정
  - [ ] 빌드 성공 확인
  - [ ] 배포된 URL에서 전 기능 테스트

- [ ] README 작성
  - [ ] 설치 방법
  - [ ] 사용 방법
  - [ ] 기술 스택

**테스트 파일:**
- [ ] `tests/contexts/AuthContext.test.ts`
- [ ] `tests/contexts/TaskContext.test.ts`
- [ ] `tests/components/KanbanBoard.test.tsx`

**검증:**
- [ ] 모든 자동 테스트 통과
- [ ] 수동 테스트 체크리스트 완료
- [ ] Vercel 배포 URL에서 완벽하게 작동
- [ ] lighthouse 성능 점수 80+ 이상

**예상 시간:** 1~2시간

---

## 시간 배분 요약 (1시간 MVP)

| 마일스톤 | 목표 | 시간 | 누적 |
|---|---|---|---|
| **M0** | 프로젝트 세팅 (Next.js + Supabase) | 30분 | 30분 |
| **M1** | 홈 + 팀 접근 (팀 ID 라우팅) | 15분 | 45분 |
| **M2** | 간단한 칸반 (3컬럼 + 할일 CRUD) | 15분 | 60분 |

**총 예상:** **정확히 1시간** ⏱️

---

## MVP 완성 후 (v2 구현 계획)

- **Realtime 동기화** — 팀 협업 즉시 반영
- **Playful 디자인** — 전체 스타일링
- **고급 기능** — 마감일, 우선순위, 통계
- **배포** — Vercel

---

## 각 마일스톤별 완료 기준

### M0 완료 기준 ✅
- [ ] `npm run dev` 실행되고 localhost:3000 접속 가능
- [ ] Supabase 테이블 3개 (teams, team_members, tasks) 생성됨
- [ ] Supabase 클라이언트 초기화 성공

### M1 완료 기준 ✅
- [ ] 홈 페이지에서 팀 ID 입력 후 `/team/[id]`로 이동 가능
- [ ] Supabase에서 팀 데이터 조회 성공
- [ ] 팀 대시보드 페이지 로드됨

### M2 완료 기준 ✅
- [ ] 할일 추가 폼에서 입력 후 Supabase에 저장됨
- [ ] 칸반 보드 3컬럼(TODO, DOING, DONE)에 할일이 표시됨
- [ ] 상태 변경 버튼 클릭 시 다른 컬럼으로 이동
- [ ] 새로고침 후 데이터 유지됨

---

---

## 주의사항 (1시간 내 완료하려면)

1. **TypeScript 에러 무시** — `npm run dev`만 되면 OK
2. **CSS 없음** — 기본 HTML 태그로, 스타일은 v2에서
3. **에러 처리 없음** — 정상 케이스만 구현
4. **Realtime 없음** — 새로고침으로 동기화 (v2)
5. **RLS 정책 없음** — 보안은 v2에서 (공개 DB로 진행)

---

## 완료 후 확인할 것

- [ ] 홈에서 팀 ID 입력 후 칸반 보드로 이동
- [ ] 할일 추가 가능
- [ ] 상태 변경 가능
- [ ] 새로고침 후 데이터 유지

---

**Phase 7 완료!** 📋

**1시간 MVP 계획 완성!**

**이제 M0부터 시작할까요?** 🚀