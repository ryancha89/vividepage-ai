# VividPage AI - Service Architecture

## 1. System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│  Next.js App (App Router)                                                   │
│  ├── Landing Page (/)                                                       │
│  ├── Dashboard (/dashboard)                                                 │
│  ├── Editor (/editor/[projectId])          ◄── Main Product Page Editor    │
│  ├── Preview (/preview/[projectId])                                         │
│  └── Settings (/settings)                                                   │
│                                                                             │
│  State Management: Zustand (Editor State) + React Query (Server State)      │
│  UI: Tailwind CSS + Framer Motion + Radix UI                                │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              API LAYER                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│  Next.js API Routes (/api/*)                                                │
│  ├── /api/auth/*           - Supabase Auth Integration                      │
│  ├── /api/projects/*       - Project CRUD                                   │
│  ├── /api/ai/generate      - AI Content Generation                          │
│  ├── /api/ai/kling/*       - Kling AI Video/Image Generation               │
│  ├── /api/ai/prompt        - Smart Prompt Optimization                      │
│  ├── /api/theme/analyze    - Color Analysis & Theme Generation              │
│  └── /api/export/*         - Export to HTML/Image                           │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
┌──────────────────────┐ ┌──────────────────┐ ┌──────────────────────┐
│    SUPABASE          │ │   EXTERNAL AI    │ │   STORAGE            │
├──────────────────────┤ ├──────────────────┤ ├──────────────────────┤
│ • Authentication     │ │ • Kling AI API   │ │ • Supabase Storage   │
│ • PostgreSQL DB      │ │   - Text-to-Image│ │   - User uploads     │
│ • Row Level Security │ │   - Text-to-Video│ │   - Generated media  │
│ • Realtime Updates   │ │   - Image-to-Video│ │   - Font files       │
│                      │ │ • OpenAI/Claude  │ │ • CDN (Vercel)       │
│                      │ │   - Prompt Opt   │ │                      │
│                      │ │   - Copy Gen     │ │                      │
└──────────────────────┘ └──────────────────┘ └──────────────────────┘
```

## 2. Database Schema (Supabase PostgreSQL)

```sql
-- Users (managed by Supabase Auth)
-- profiles table for extended user data
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  subscription_tier TEXT DEFAULT 'free',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects (상세페이지 프로젝트)
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  status TEXT DEFAULT 'draft', -- draft, published, archived
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Project Content (JSON으로 전체 페이지 구조 저장)
CREATE TABLE project_contents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  content JSONB NOT NULL, -- 전체 섹션, 컴포넌트, 스타일 정보
  theme JSONB, -- 테마 설정 (colors, fonts, spacing)
  version INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Generated Assets (AI 생성 에셋)
CREATE TABLE generated_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'image', 'video'
  prompt TEXT,
  enhanced_prompt TEXT,
  url TEXT,
  thumbnail_url TEXT,
  metadata JSONB, -- duration, resolution, etc.
  status TEXT DEFAULT 'pending', -- pending, processing, completed, failed
  kling_task_id TEXT, -- Kling AI task tracking
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Custom Fonts
CREATE TABLE custom_fonts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  font_family TEXT NOT NULL,
  font_weight TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Theme Presets
CREATE TABLE theme_presets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  name TEXT NOT NULL,
  is_public BOOLEAN DEFAULT false,
  colors JSONB NOT NULL,
  typography JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 3. Editor State Structure (Zustand)

```typescript
interface EditorState {
  // Project Info
  projectId: string;
  projectName: string;

  // Canvas State
  sections: Section[];
  selectedSectionId: string | null;
  selectedComponentId: string | null;

  // Theme
  theme: ThemeConfig;

  // History for Undo/Redo
  history: HistoryState[];
  historyIndex: number;

  // UI State
  leftPanelTab: 'components' | 'layers' | 'assets';
  rightPanelTab: 'style' | 'settings' | 'ai';
  zoom: number;

  // Actions
  addSection: (section: Section) => void;
  updateSection: (id: string, updates: Partial<Section>) => void;
  removeSection: (id: string) => void;
  reorderSections: (sourceIndex: number, destIndex: number) => void;
  setTheme: (theme: ThemeConfig) => void;
  undo: () => void;
  redo: () => void;
}

interface Section {
  id: string;
  type: SectionType;
  components: Component[];
  style: SectionStyle;
  order: number;
}

type SectionType =
  | 'hero'
  | 'features'
  | 'gallery'
  | 'reviews'
  | 'faq'
  | 'comparison'
  | 'cta'
  | 'custom';

interface ThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    muted: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    baseSize: number;
    lineHeight: number;
    headingWeight: number;
  };
  spacing: {
    sectionPadding: number;
    componentGap: number;
  };
}
```

## 4. Kling AI Integration Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    VIDEO GENERATION FLOW                         │
└─────────────────────────────────────────────────────────────────┘

User Input                Smart Prompt              Kling AI API
    │                     Optimizer                      │
    ▼                         │                          ▼
┌─────────┐              ┌─────────┐              ┌─────────────┐
│ Simple  │──────────────│ Enhanced│──────────────│ Task Create │
│ Prompt  │              │ Prompt  │              │ POST /tasks │
└─────────┘              └─────────┘              └─────────────┘
                                                        │
                                                        ▼
                                                 ┌─────────────┐
                                                 │ Task ID     │
                                                 │ Returned    │
                                                 └─────────────┘
                                                        │
                              ┌──────────────────────────┘
                              ▼
                    ┌──────────────────┐
                    │  Polling Loop    │
                    │  GET /tasks/{id} │
                    │  (every 5-10s)   │
                    └──────────────────┘
                              │
            ┌─────────────────┼─────────────────┐
            ▼                 ▼                 ▼
      ┌──────────┐     ┌──────────┐      ┌──────────┐
      │ pending  │     │processing│      │completed │
      │ status   │     │ status   │      │ status   │
      └──────────┘     └──────────┘      └──────────┘
                                               │
                                               ▼
                                        ┌──────────┐
                                        │Video URL │
                                        │  Ready   │
                                        └──────────┘
```

## 5. Component Library Structure

```
Commerce Components
├── Hero Sections
│   ├── HeroFullWidth (전체 너비 히어로)
│   ├── HeroSplit (좌우 분할)
│   └── HeroVideo (비디오 배경)
│
├── Feature Sections
│   ├── FeatureGrid (3/4열 그리드)
│   ├── FeatureAlternating (좌우 교차)
│   └── FeatureIconList (아이콘 리스트)
│
├── Gallery Sections
│   ├── GalleryGrid (그리드 갤러리)
│   ├── GalleryCarousel (캐러셀)
│   └── GalleryMasonry (메이슨리)
│
├── Social Proof
│   ├── ReviewCards (리뷰 카드)
│   ├── TestimonialSlider (고객 후기)
│   └── TrustBadges (신뢰 배지)
│
├── Information
│   ├── FAQAccordion (FAQ 아코디언)
│   ├── ComparisonTable (비교표)
│   └── SpecificationList (스펙 리스트)
│
└── Conversion
    ├── CTABanner (CTA 배너)
    ├── PricingCard (가격 카드)
    └── CountdownTimer (카운트다운)
```

## 6. API Endpoints

### AI Generation
```
POST /api/ai/kling/text-to-image
POST /api/ai/kling/text-to-video
POST /api/ai/kling/image-to-video
GET  /api/ai/kling/task/:taskId
POST /api/ai/prompt/enhance
POST /api/ai/copy/generate
```

### Theme & Design
```
POST /api/theme/analyze-image    - 이미지에서 색상 추출
POST /api/theme/generate         - AI 테마 생성
GET  /api/theme/presets          - 프리셋 목록
POST /api/fonts/upload           - 폰트 업로드
```

### Project Management
```
GET    /api/projects
POST   /api/projects
GET    /api/projects/:id
PUT    /api/projects/:id
DELETE /api/projects/:id
POST   /api/projects/:id/export
```

## 7. Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        VERCEL                                │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  Edge Network (Global CDN)                              ││
│  │  • Static Assets                                        ││
│  │  • Next.js ISR Pages                                    ││
│  └─────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────┐│
│  │  Serverless Functions                                   ││
│  │  • API Routes                                           ││
│  │  • AI Processing                                        ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
       ┌──────────┐    ┌──────────┐    ┌──────────┐
       │ Supabase │    │ Kling AI │    │ OpenAI/  │
       │ (ap-ne)  │    │   API    │    │ Claude   │
       └──────────┘    └──────────┘    └──────────┘
```
