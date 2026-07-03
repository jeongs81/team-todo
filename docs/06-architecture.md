# Phase 6: 아키텍처 (Architecture)

## 기술 스택 확정

| 계층 | 기술 | 버전 | 용도 |
|---|---|---|---|
| **Frontend** | Next.js | 14 | 풀스택 프레임워크, SSR/SSG |
| **UI Framework** | React | 18 | 컴포넌트 기반 UI |
| **언어** | TypeScript | 최신 | 타입 안전성 |
| **Styling** | Tailwind CSS | 3 | 유틸리티 기반 스타일링 |
| **상태 관리** | React Context | - | 전역 상태 (Supabase와 조화) |
| **Database** | Supabase | - | PostgreSQL + Realtime |
| **Realtime** | Supabase Realtime | - | 실시간 데이터 동기화 |
| **Deployment** | Vercel | - | Next.js 최적화 배포 |
| **Testing** | Jest | 최신 | 단위 테스트 |
| **Testing** | React Testing Library | 최신 | 컴포넌트 테스트 |

---

## 폴더 구조

```
todo-app/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── page.tsx                 # 홈 페이지 (팀 ID 입력)
│   │   ├── layout.tsx               # 루트 레이아웃
│   │   ├── team/[id]/
│   │   │   ├── page.tsx            # 팀 대시보드 (칸반 보드)
│   │   │   └── layout.tsx          # 팀 레이아웃
│   │   └── api/
│   │       ├── teams/
│   │       │   ├── route.ts        # 팀 API
│   │       │   └── [id]/
│   │       │       ├── route.ts    # 팀 상세 API
│   │       │       └── members/
│   │       │           └── route.ts # 팀 멤버 API
│   │       └── tasks/
│   │           └── route.ts        # 할일 API
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx          # 상단 헤더
│   │   │   └── Sidebar.tsx         # 사이드바 (필요시)
│   │   │
│   │   ├── kanban/
│   │   │   ├── KanbanBoard.tsx     # 칸반 보드 메인
│   │   │   ├── KanbanColumn.tsx    # 각 컬럼 (할일/진행/완료)
│   │   │   ├── TaskCard.tsx        # 할일 카드
│   │   │   └── TaskForm.tsx        # 할일 추가 폼
│   │   │
│   │   ├── goal/
│   │   │   ├── GoalSection.tsx     # 팀 목표 섹션
│   │   │   └── ProgressBar.tsx     # 진행률 바
│   │   │
│   │   ├── stats/
│   │   │   ├── StatsPanel.tsx      # 통계 패널
│   │   │   └── StatCard.tsx        # 개별 통계 카드
│   │   │
│   │   ├── modals/
│   │   │   ├── TaskModal.tsx       # 할일 상세 모달
│   │   │   └── ConfirmDialog.tsx   # 확인 대화
│   │   │
│   │   └── common/
│   │       ├── Button.tsx          # 공통 버튼
│   │       ├── Input.tsx           # 공통 입력
│   │       └── EmptyState.tsx      # 빈 상태
│   │
│   ├── contexts/
│   │   ├── TaskContext.tsx         # 할일 전역 상태
│   │   └── TeamContext.tsx         # 팀 정보 상태
│   │
│   ├── hooks/
│   │   ├── useTasks.ts             # 할일 CRUD 훅
│   │   ├── useTeam.ts              # 팀 정보 훅
│   │   └── useRealtime.ts          # Realtime 구독 훅
│   │
│   ├── lib/
│   │   ├── supabase.ts             # Supabase 클라이언트 초기화
│   │   ├── api.ts                  # API 유틸리티 함수
│   │   └── utils.ts                # 일반 유틸리티
│   │
│   ├── types/
│   │   ├── index.ts                # 타입 정의
│   │   └── database.ts             # DB 타입 (Supabase 타입 생성)
│   │
│   └── styles/
│       └── globals.css             # 전역 스타일 (Tailwind 기본)
│
├── public/                         # 정적 파일
├── tests/                          # 테스트 파일
│   ├── components/
│   ├── hooks/
│   └── lib/
│
├── .env.example                    # 환경 변수 예시
├── .env.local                      # 환경 변수 (git 무시)
├── tsconfig.json
├── tailwind.config.ts
├── jest.config.js
└── package.json
```

---

## 데이터 스키마 (Supabase PostgreSQL)

### 1. users 테이블
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- RLS 정책: 각 사용자는 자신의 정보만 수정 가능
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
```

### 2. teams 테이블
```sql
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- RLS 정책: 팀 멤버만 접근 가능
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
```

### 3. team_members 테이블
```sql
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) DEFAULT 'member', -- 'owner', 'member'
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
```

### 4. tasks 테이블
```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'todo', -- 'todo', 'in_progress', 'done'
  category VARCHAR(100),
  tags TEXT[] DEFAULT ARRAY[]::TEXT[], -- 배열 타입
  due_date DATE,
  assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- 인덱스: 팀별, 상태별 빠른 조회
CREATE INDEX idx_tasks_team_id ON tasks(team_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
```

### 5. activity_log 테이블 (통계용)
```sql
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL, -- 'created', 'updated', 'completed'
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_team_id ON activity_logs(team_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
```

---

## TypeScript 타입 정의

```typescript
// types/index.ts

export type User = {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
};

export type Team = {
  id: string;
  name: string;
  description?: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
};

export type TeamMember = {
  id: string;
  team_id: string;
  user_id: string;
  role: 'owner' | 'member';
  joined_at: string;
};

export type Task = {
  id: string;
  team_id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done';
  category?: string;
  tags?: string[];
  due_date?: string;
  assignee_id?: string;
  assignee?: User; // 조인된 사용자 정보
  created_by: string;
  created_by_user?: User; // 조인된 사용자 정보
  created_at: string;
  updated_at: string;
  completed_at?: string;
};

export type TaskStats = {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
  completed_this_week: number;
  overdue: number;
};

export type TeamStats = {
  team_id: string;
  tasks: TaskStats;
  members: number;
  completed_today: number;
  completed_this_week: number;
};
```

---

## 상태 관리 구조 (React Context)

### AuthContext
```typescript
// contexts/AuthContext.tsx
interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
```

### TaskContext
```typescript
// contexts/TaskContext.tsx
interface TaskContextType {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  selectedTeamId: string;
  
  // CRUD
  addTask: (task: Omit<Task, 'id' | 'created_at'>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  moveTask: (id: string, status: Task['status']) => Promise<void>;
  
  // 필터링
  getTasksByStatus: (status: Task['status']) => Task[];
  getTasksByCategory: (category: string) => Task[];
  getOverdueTasks: () => Task[];
  getTasksForToday: () => Task[];
  
  // Realtime 구독
  subscribeToTaskChanges: (teamId: string) => void;
}

export const TaskContext = createContext<TaskContextType | undefined>(undefined);
```

### TeamContext
```typescript
// contexts/TeamContext.tsx
interface TeamContextType {
  currentTeam: Team | null;
  teams: Team[];
  members: TeamMember[];
  loading: boolean;
  error: string | null;
  
  selectTeam: (teamId: string) => void;
  createTeam: (name: string, description?: string) => Promise<void>;
  addMember: (email: string) => Promise<void>;
  removeMember: (userId: string) => Promise<void>;
}

export const TeamContext = createContext<TeamContextType | undefined>(undefined);
```

---

## 데이터 흐름 다이어그램

```
┌─────────────────────────────────────────────────────┐
│  UI Components (React)                              │
│  - KanbanBoard, TaskCard, GoalSection, StatsPanel  │
└────────────────┬────────────────────────────────────┘
                 │ 사용자 액션 (클릭, 입력)
                 ↓
┌─────────────────────────────────────────────────────┐
│  Custom Hooks (useTasks, useTeam, useAuth)         │
│  - 비즈니스 로직, 데이터 페칭, 캐싱               │
└────────────────┬────────────────────────────────────┘
                 │ API 요청 / Context 업데이트
                 ↓
┌─────────────────────────────────────────────────────┐
│  React Context (AuthContext, TaskContext)           │
│  - 전역 상태 관리                                   │
└────────────────┬────────────────────────────────────┘
                 │ Supabase 클라이언트 호출
                 ↓
┌─────────────────────────────────────────────────────┐
│  Supabase Client                                    │
│  - PostgreSQL 쿼리, Realtime 구독                  │
└────────────────┬────────────────────────────────────┘
                 │
      ┌──────────┴──────────┐
      ↓                     ↓
   PostgreSQL         Supabase Realtime
   (CRUD)            (실시간 동기화)
      │                     │
      └──────────┬──────────┘
                 ↓
        📊 다른 팀원의 클라이언트 업데이트
```

---

## API 설계 (Next.js API Routes)

### 팀 관련
- **POST /api/teams** — 팀 생성
- **GET /api/teams** — 내 팀 목록
- **GET /api/teams/[id]** — 팀 상세
- **POST /api/teams/[id]/members** — 팀 멤버 추가
- **DELETE /api/teams/[id]/members/[userId]** — 팀 멤버 제거

### 할일 관련
- **POST /api/tasks** — 할일 생성
- **GET /api/tasks?teamId=xxx** — 팀의 할일 목록
- **PATCH /api/tasks/[id]** — 할일 수정
- **DELETE /api/tasks/[id]** — 할일 삭제
- **PATCH /api/tasks/[id]/status** — 상태 변경

### 통계 관련
- **GET /api/stats/team/[teamId]** — 팀 통계
- **GET /api/stats/user** — 개인 통계

---

## Realtime 구현

### Supabase Realtime 구독
```typescript
// hooks/useRealtime.ts
export const useRealtime = (teamId: string) => {
  const { dispatch } = useTaskContext();

  useEffect(() => {
    const subscription = supabase
      .channel(`tasks:${teamId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `team_id=eq.${teamId}`
        },
        (payload) => {
          // INSERT, UPDATE, DELETE 이벤트 처리
          dispatch({ type: 'UPDATE_TASKS', payload: payload.new });
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [teamId]);
};
```

---

## 보안 및 접근 제어

### 공개 팀 링크 기반 접근

인증 대신 **공개 링크** 기반으로 팀에 접근합니다:

```
https://todo-app.vercel.app/team/[TEAM_ID]
```

- **팀 ID:** UUID로 생성 (충분히 긴 무작위 ID)
- **팀 멤버:** 링크를 아는 사람이면 누구나 접근 가능
- **데이터 보호:** 팀 ID가 비공개 링크로 작동

### 향후 보안 강화 (v2)
- Supabase Auth 추가
- 팀별 초대 링크 (일회성 또는 기한 제한)
- 역할 관리 (owner, editor, viewer)

---

## 의존성 (package.json 핵심)

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.0.0",
    "@supabase/supabase-js": "^2.38.0",
    "tailwindcss": "^3.3.0"
  },
  "devDependencies": {
    "jest": "^29.0.0",
    "react-testing-library": "^14.0.0",
    "@types/jest": "^29.0.0"
  }
}
```

---

## 다음 단계: Phase 7

- 구현 계획 (마일스톤)
- 각 마일스톤별 기능 상세
- 예상 시간 배분
- 테스트 전략

---

**Phase 6 완료!** 🏗️

**핵심:** Next.js + Supabase + React Context로 실시간 팀 협업 할일 앱의 기술 기반을 마련했습니다.

**다음 Phase(7 — 구현 계획)로 넘어갈까요?** 🚀
