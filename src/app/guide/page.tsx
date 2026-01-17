'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Play,
  MousePointer2,
  Layers,
  Palette,
  Video,
  Image as ImageIcon,
  Type,
  Move,
  Eye,
  Download,
  Wand2,
  CheckCircle2,
  ChevronRight,
  LayoutGrid,
  Settings,
  Pipette,
} from 'lucide-react';

// Visual Diagram Components for each step
function StepVisual({ type }: { type: string }) {
  switch (type) {
    case 'step1':
      return (
        <div className="bg-gray-900 rounded-lg p-4 text-white">
          <div className="flex gap-3 h-64">
            {/* Left Panel Highlight */}
            <div className="w-1/4 bg-blue-500/20 border-2 border-blue-400 rounded-lg p-3 relative">
              <div className="absolute -top-3 left-2 bg-blue-500 text-xs px-2 py-1 rounded">클릭!</div>
              <div className="text-xs text-blue-300 mb-2">컴포넌트</div>
              <div className="space-y-2">
                {['히어로', '특장점', '갤러리', 'CTA'].map((name) => (
                  <div key={name} className="bg-gray-700 rounded p-2 text-xs flex items-center gap-2 hover:bg-gray-600 cursor-pointer">
                    <div className="w-4 h-4 bg-gray-500 rounded" />
                    {name}
                  </div>
                ))}
              </div>
            </div>
            {/* Canvas */}
            <div className="flex-1 bg-gray-800 rounded-lg p-3 flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-500/30 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">+</span>
                </div>
                <div className="text-sm text-gray-400">섹션을 추가하세요</div>
                <button className="mt-3 px-4 py-2 bg-blue-500 rounded text-xs">
                  히어로 섹션으로 시작
                </button>
              </div>
            </div>
            {/* Right Panel */}
            <div className="w-1/4 bg-gray-800 rounded-lg p-3">
              <div className="text-xs text-gray-500">스타일</div>
            </div>
          </div>
        </div>
      );

    case 'step2':
      return (
        <div className="bg-gray-900 rounded-lg p-4 text-white">
          <div className="flex gap-3 h-64">
            <div className="w-1/4 bg-gray-800 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-2">레이어</div>
              <div className="space-y-1">
                <div className="bg-blue-500/30 border border-blue-400 rounded p-2 text-xs">히어로 섹션</div>
                <div className="bg-gray-700 rounded p-2 text-xs">특장점</div>
              </div>
            </div>
            <div className="flex-1 bg-gray-800 rounded-lg p-3 relative">
              {/* Section with toolbar */}
              <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-white text-gray-800 rounded-lg shadow-lg px-3 py-2 flex items-center gap-2 text-xs z-10">
                <div className="cursor-grab">⋮⋮</div>
                <span className="text-gray-500">히어로</span>
                <div className="w-px h-4 bg-gray-300" />
                <button className="hover:bg-gray-100 p-1 rounded">📋</button>
                <button className="hover:bg-red-100 text-red-500 p-1 rounded">🗑</button>
              </div>
              <div className="mt-12 border-2 border-blue-400 rounded-lg p-6 bg-blue-500/10">
                <div className="text-center">
                  <div className="text-lg font-bold mb-2">히어로 섹션</div>
                  <div className="text-xs text-gray-400">클릭하여 선택됨</div>
                </div>
              </div>
              <div className="mt-3 border border-gray-600 rounded-lg p-4 bg-gray-700/50">
                <div className="text-center text-xs text-gray-500">특장점 섹션</div>
              </div>
            </div>
            <div className="w-1/4 bg-gray-800 rounded-lg p-3">
              <div className="text-xs text-gray-500">스타일</div>
            </div>
          </div>
        </div>
      );

    case 'step3':
      return (
        <div className="bg-gray-900 rounded-lg p-4 text-white">
          <div className="flex gap-3 h-64">
            <div className="w-1/4 bg-gray-800 rounded-lg p-3">
              <div className="text-xs text-gray-500">컴포넌트</div>
            </div>
            <div className="flex-1 bg-gray-800 rounded-lg p-3">
              <div className="h-full rounded-lg overflow-hidden" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                <div className="p-6 text-center">
                  <div className="text-xl font-bold mb-2">당신의 제품</div>
                  <div className="text-sm opacity-80">테마 색상이 적용됩니다</div>
                </div>
              </div>
            </div>
            {/* Right Panel Highlight */}
            <div className="w-1/4 bg-blue-500/20 border-2 border-blue-400 rounded-lg p-3 relative">
              <div className="absolute -top-3 right-2 bg-blue-500 text-xs px-2 py-1 rounded">여기!</div>
              <div className="text-xs text-blue-300 mb-3">스타일</div>
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-gray-400 mb-1">색상</div>
                  <div className="flex gap-1">
                    <div className="w-6 h-6 rounded bg-indigo-500 ring-2 ring-white" />
                    <div className="w-6 h-6 rounded bg-purple-500" />
                    <div className="w-6 h-6 rounded bg-amber-500" />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 mb-1">폰트</div>
                  <div className="bg-gray-700 rounded p-1 text-xs">Pretendard</div>
                </div>
                <button className="w-full bg-blue-500/30 text-blue-300 rounded p-2 text-xs">
                  🎨 이미지에서 추출
                </button>
              </div>
            </div>
          </div>
        </div>
      );

    case 'step4':
      return (
        <div className="bg-gray-900 rounded-lg p-4 text-white">
          <div className="flex gap-3 h-64">
            <div className="w-1/4 bg-gray-800 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-2">에셋</div>
              <div className="grid grid-cols-2 gap-1">
                <div className="aspect-square bg-gradient-to-br from-purple-500 to-pink-500 rounded" />
                <div className="aspect-square bg-gradient-to-br from-blue-500 to-cyan-500 rounded" />
                <div className="aspect-square bg-gray-700 rounded flex items-center justify-center">
                  <span className="text-xs">🔄</span>
                </div>
              </div>
            </div>
            <div className="flex-1 bg-gray-800 rounded-lg p-3 flex items-center justify-center">
              <div className="text-center">
                <div className="w-32 h-32 mx-auto rounded-lg bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 flex items-center justify-center mb-3">
                  <span className="text-3xl">✨</span>
                </div>
                <div className="text-xs text-gray-400">AI로 생성된 이미지</div>
              </div>
            </div>
            {/* Right Panel - AI Tab Highlight */}
            <div className="w-1/4 bg-blue-500/20 border-2 border-blue-400 rounded-lg p-3 relative">
              <div className="absolute -top-3 right-2 bg-blue-500 text-xs px-2 py-1 rounded">AI 탭!</div>
              <div className="flex gap-1 mb-3">
                <div className="flex-1 bg-blue-500 rounded p-1 text-xs text-center">이미지</div>
                <div className="flex-1 bg-gray-700 rounded p-1 text-xs text-center">비디오</div>
              </div>
              <div className="bg-gray-700 rounded p-2 mb-2">
                <div className="text-xs text-gray-400 mb-1">프롬프트</div>
                <div className="text-xs">고급스러운 화장품...</div>
              </div>
              <button className="w-full bg-gradient-to-r from-blue-500 to-purple-500 rounded p-2 text-xs">
                ✨ 이미지 생성
              </button>
            </div>
          </div>
        </div>
      );

    case 'step5':
      return (
        <div className="bg-gray-900 rounded-lg p-4 text-white">
          <div className="flex gap-3 h-64">
            {/* Left Panel - Layers Tab Highlight */}
            <div className="w-1/4 bg-blue-500/20 border-2 border-blue-400 rounded-lg p-3 relative">
              <div className="absolute -top-3 left-2 bg-blue-500 text-xs px-2 py-1 rounded">레이어!</div>
              <div className="text-xs text-blue-300 mb-2">레이어 (4)</div>
              <div className="space-y-1">
                {['히어로 섹션', '특장점', '갤러리', 'CTA'].map((name, i) => (
                  <div key={name} className={`flex items-center gap-2 p-2 rounded text-xs ${i === 0 ? 'bg-blue-500/30 border border-blue-400' : 'bg-gray-700'}`}>
                    <span className="cursor-grab">⋮⋮</span>
                    <span className="flex-1">{name}</span>
                    <span className="opacity-50">🔓</span>
                    <span className="opacity-50">🗑</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 bg-gray-800 rounded-lg p-3">
              <div className="space-y-2">
                <div className="border-2 border-blue-400 rounded p-3 bg-blue-500/10 text-xs">히어로 섹션</div>
                <div className="border border-gray-600 rounded p-3 text-xs text-gray-500">특장점</div>
                <div className="border border-gray-600 rounded p-3 text-xs text-gray-500">갤러리</div>
                <div className="border border-gray-600 rounded p-3 text-xs text-gray-500">CTA</div>
              </div>
            </div>
            <div className="w-1/4 bg-gray-800 rounded-lg p-3">
              <div className="text-xs text-gray-500">스타일</div>
            </div>
          </div>
        </div>
      );

    case 'step6':
      return (
        <div className="bg-gray-900 rounded-lg p-4 text-white">
          {/* Header with buttons highlighted */}
          <div className="bg-gray-800 rounded-lg p-2 mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-xs">V</div>
              <span className="text-xs">내 상세페이지</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-blue-500/30 border border-blue-400 rounded px-2 py-1 text-xs flex items-center gap-1">
                👁 미리보기
              </div>
              <div className="bg-gray-700 rounded px-2 py-1 text-xs">💾 저장</div>
              <div className="bg-blue-500 rounded px-2 py-1 text-xs">📥 내보내기</div>
              <div className="bg-green-500 rounded px-2 py-1 text-xs">🚀 게시</div>
            </div>
          </div>
          <div className="h-48 bg-gray-800 rounded-lg p-3 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-3">
                <span className="text-2xl">✓</span>
              </div>
              <div className="text-sm mb-1">페이지 완성!</div>
              <div className="text-xs text-gray-400">내보내기하여 쇼핑몰에 업로드하세요</div>
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div className="bg-gray-100 rounded-lg p-8 flex items-center justify-center h-64">
          <div className="text-gray-400">Visual Guide</div>
        </div>
      );
  }
}

const steps = [
  {
    id: 1,
    title: '섹션 추가하기',
    icon: LayoutGrid,
    description: '상세페이지의 기본 구조를 만드는 첫 단계입니다.',
    details: [
      {
        instruction: '왼쪽 패널의 "컴포넌트" 탭을 클릭하세요',
        tip: '섹션 템플릿 목록이 나타납니다',
      },
      {
        instruction: '원하는 섹션 템플릿을 클릭하세요',
        tip: '히어로, 특장점, 갤러리, 리뷰, FAQ, CTA 등',
      },
      {
        instruction: '또는 캔버스의 "히어로 섹션으로 시작" 버튼을 클릭하세요',
        tip: '빈 캔버스일 때 나타납니다',
      },
    ],
    visual: 'step1',
  },
  {
    id: 2,
    title: '섹션 편집하기',
    icon: MousePointer2,
    description: '추가된 섹션을 선택하고 편집합니다.',
    details: [
      {
        instruction: '캔버스에서 편집할 섹션을 클릭하세요',
        tip: '섹션 주위에 파란색 테두리가 나타납니다',
      },
      {
        instruction: '섹션 위에 마우스를 올리면 툴바가 나타납니다',
        tip: '드래그, 복제, 삭제 버튼이 있습니다',
      },
      {
        instruction: '드래그 핸들(⋮⋮)을 잡고 위아래로 끌어서 순서를 변경하세요',
        tip: '섹션 순서를 자유롭게 조정할 수 있습니다',
      },
    ],
    visual: 'step2',
  },
  {
    id: 3,
    title: '스타일 변경하기',
    icon: Palette,
    description: '색상, 폰트, 간격 등 디자인을 커스터마이즈합니다.',
    details: [
      {
        instruction: '오른쪽 패널의 "스타일" 탭을 클릭하세요',
        tip: '색상 팔레트와 타이포그래피 설정이 나타납니다',
      },
      {
        instruction: '색상을 클릭하여 Primary, Secondary, Accent 색상을 변경하세요',
        tip: '제품 브랜드에 맞는 색상을 선택하세요',
      },
      {
        instruction: '"이미지에서 추출" 버튼으로 제품 사진에서 색상을 자동 추출하세요',
        tip: '업로드한 이미지의 주요 색상을 분석합니다',
      },
    ],
    visual: 'step3',
  },
  {
    id: 4,
    title: 'AI로 이미지/영상 생성하기',
    icon: Sparkles,
    description: 'Kling AI를 활용하여 콘텐츠를 생성합니다.',
    details: [
      {
        instruction: '오른쪽 패널의 "AI" 탭을 클릭하세요',
        tip: 'AI 생성 인터페이스가 나타납니다',
      },
      {
        instruction: '"이미지" 또는 "비디오" 버튼을 선택하세요',
        tip: '생성할 콘텐츠 유형을 선택합니다',
      },
      {
        instruction: '프롬프트를 입력하고 "생성" 버튼을 클릭하세요',
        tip: '예: "고급스러운 화장품 제품이 회전하는 영상"',
      },
      {
        instruction: '"프롬프트 최적화" 버튼으로 더 좋은 결과를 얻으세요',
        tip: 'AI가 프롬프트를 자동으로 개선합니다',
      },
    ],
    visual: 'step4',
  },
  {
    id: 5,
    title: '레이어 관리하기',
    icon: Layers,
    description: '섹션 구조를 한눈에 보고 관리합니다.',
    details: [
      {
        instruction: '왼쪽 패널의 "레이어" 탭을 클릭하세요',
        tip: '모든 섹션 목록이 나타납니다',
      },
      {
        instruction: '섹션을 클릭하여 선택하세요',
        tip: '해당 섹션으로 캔버스가 스크롤됩니다',
      },
      {
        instruction: '자물쇠 아이콘으로 섹션을 잠그거나 휴지통으로 삭제하세요',
        tip: '잠긴 섹션은 실수로 편집되지 않습니다',
      },
    ],
    visual: 'step5',
  },
  {
    id: 6,
    title: '미리보기 및 내보내기',
    icon: Eye,
    description: '완성된 페이지를 확인하고 내보냅니다.',
    details: [
      {
        instruction: '상단 툴바의 👁 (눈) 아이콘을 클릭하여 미리보기 모드로 전환하세요',
        tip: '실제 고객에게 보여질 모습을 확인합니다',
      },
      {
        instruction: '"저장" 버튼으로 작업을 저장하세요',
        tip: '자동 저장도 지원됩니다',
      },
      {
        instruction: '"내보내기" 버튼으로 HTML 파일로 내보내세요',
        tip: '쇼핑몰에 바로 업로드할 수 있습니다',
      },
      {
        instruction: '"게시" 버튼으로 바로 온라인에 공개하세요',
        tip: '공유 가능한 링크가 생성됩니다',
      },
    ],
    visual: 'step6',
  },
];

const tips = [
  {
    icon: Wand2,
    title: '프롬프트 작성 팁',
    description: '구체적으로 작성할수록 좋은 결과가 나옵니다. "예쁜 화장품" 보다 "흰색 배경 위에 골드 패키지의 고급 스킨케어 제품, 부드러운 조명"이 더 좋습니다.',
  },
  {
    icon: Pipette,
    title: '색상 조합 팁',
    description: '제품 사진을 업로드하고 "이미지에서 추출" 기능을 사용하면 제품과 어울리는 색상을 자동으로 찾아줍니다.',
  },
  {
    icon: Layers,
    title: '섹션 구성 팁',
    description: '히어로 → 특장점 → 갤러리 → 리뷰 → FAQ → CTA 순서가 가장 효과적인 상세페이지 구조입니다.',
  },
];

export default function GuidePage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [viewMode, setViewMode] = useState<'overview' | 'step'>('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-gray-900">VividPage AI</span>
          </Link>
          <Link
            href="/editor"
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            에디터 열기
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl font-bold mb-4">VividPage AI 사용 가이드</h1>
          <p className="text-blue-100 text-lg mb-8">
            몇 분 만에 프로급 상세페이지를 만드는 방법을 알아보세요
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setViewMode('overview')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                viewMode === 'overview'
                  ? 'bg-white text-blue-600'
                  : 'bg-blue-500/30 text-white hover:bg-blue-500/50'
              }`}
            >
              전체 보기
            </button>
            <button
              onClick={() => {
                setViewMode('step');
                setCurrentStep(0);
              }}
              className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                viewMode === 'step'
                  ? 'bg-white text-blue-600'
                  : 'bg-blue-500/30 text-white hover:bg-blue-500/50'
              }`}
            >
              <Play className="w-4 h-4" />
              단계별 튜토리얼
            </button>
          </div>
        </div>
      </section>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        {viewMode === 'overview' ? (
          <>
            {/* Quick Start */}
            <section className="mb-16">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
                빠른 시작 가이드
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { step: 1, title: '섹션 추가', desc: '왼쪽 패널에서 템플릿 선택', icon: LayoutGrid },
                  { step: 2, title: '스타일 설정', desc: '오른쪽 패널에서 색상/폰트 변경', icon: Palette },
                  { step: 3, title: '내보내기', desc: '완성 후 HTML로 다운로드', icon: Download },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                        <item.icon className="w-6 h-6" />
                      </div>
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {item.step}
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Detailed Steps */}
            <section className="mb-16">
              <h2 className="text-2xl font-bold text-gray-900 mb-8">상세 사용법</h2>
              <div className="space-y-6">
                {steps.map((step, index) => (
                  <div
                    key={step.id}
                    className="bg-white rounded-xl border border-gray-200 overflow-hidden"
                  >
                    <button
                      onClick={() => {
                        setViewMode('step');
                        setCurrentStep(index);
                      }}
                      className="w-full p-6 flex items-center gap-6 hover:bg-gray-50 transition-colors text-left"
                    >
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white flex-shrink-0">
                        <step.icon className="w-7 h-7" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-sm font-medium text-blue-600">Step {step.id}</span>
                          <h3 className="text-lg font-semibold text-gray-900">{step.title}</h3>
                        </div>
                        <p className="text-gray-600">{step.description}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Tips */}
            <section className="mb-16">
              <h2 className="text-2xl font-bold text-gray-900 mb-8">유용한 팁</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {tips.map((tip, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-200"
                  >
                    <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 mb-4">
                      <tip.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{tip.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{tip.description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Interface Overview */}
            <section className="mb-16">
              <h2 className="text-2xl font-bold text-gray-900 mb-8">에디터 화면 구성</h2>
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center mb-6 relative overflow-hidden">
                    {/* Simplified Editor Layout Preview */}
                    <div className="absolute inset-4 flex gap-2">
                      {/* Left Panel */}
                      <div className="w-1/5 bg-white rounded-lg border border-gray-300 p-3 flex flex-col">
                        <div className="text-xs font-medium text-gray-500 mb-2">왼쪽 패널</div>
                        <div className="space-y-1">
                          <div className="h-6 bg-blue-100 rounded text-xs flex items-center px-2 text-blue-700">컴포넌트</div>
                          <div className="h-6 bg-gray-100 rounded text-xs flex items-center px-2 text-gray-500">레이어</div>
                          <div className="h-6 bg-gray-100 rounded text-xs flex items-center px-2 text-gray-500">에셋</div>
                        </div>
                        <div className="mt-3 flex-1 bg-gray-50 rounded p-2">
                          <div className="text-xs text-gray-400 mb-2">섹션 템플릿</div>
                          <div className="grid grid-cols-2 gap-1">
                            {['히어로', '특장점', '갤러리', 'CTA'].map((s) => (
                              <div key={s} className="h-8 bg-gray-200 rounded text-xs flex items-center justify-center text-gray-600">
                                {s}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Canvas */}
                      <div className="flex-1 bg-gray-200 rounded-lg border border-gray-300 p-3 flex flex-col">
                        <div className="text-xs font-medium text-gray-500 mb-2 text-center">캔버스 (편집 영역)</div>
                        <div className="flex-1 bg-white rounded border border-gray-300 p-4 flex items-center justify-center">
                          <div className="text-center">
                            <div className="text-gray-400 text-sm mb-2">상세페이지 미리보기</div>
                            <div className="text-xs text-gray-300">섹션들이 여기에 표시됩니다</div>
                          </div>
                        </div>
                      </div>

                      {/* Right Panel */}
                      <div className="w-1/5 bg-white rounded-lg border border-gray-300 p-3 flex flex-col">
                        <div className="text-xs font-medium text-gray-500 mb-2">오른쪽 패널</div>
                        <div className="space-y-1">
                          <div className="h-6 bg-blue-100 rounded text-xs flex items-center px-2 text-blue-700">스타일</div>
                          <div className="h-6 bg-gray-100 rounded text-xs flex items-center px-2 text-gray-500">설정</div>
                          <div className="h-6 bg-gray-100 rounded text-xs flex items-center px-2 text-gray-500">AI</div>
                        </div>
                        <div className="mt-3 flex-1 bg-gray-50 rounded p-2">
                          <div className="text-xs text-gray-400 mb-2">색상 팔레트</div>
                          <div className="flex gap-1 mb-2">
                            <div className="w-6 h-6 bg-blue-500 rounded"></div>
                            <div className="w-6 h-6 bg-indigo-500 rounded"></div>
                            <div className="w-6 h-6 bg-amber-500 rounded"></div>
                          </div>
                          <div className="text-xs text-gray-400 mb-1">타이포그래피</div>
                          <div className="h-4 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-6 text-sm">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        왼쪽 패널
                      </h4>
                      <ul className="text-gray-600 space-y-1">
                        <li>• 섹션 템플릿 추가</li>
                        <li>• 레이어 목록 관리</li>
                        <li>• AI 생성 에셋 보기</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        캔버스 (중앙)
                      </h4>
                      <ul className="text-gray-600 space-y-1">
                        <li>• 실시간 페이지 미리보기</li>
                        <li>• 섹션 선택 및 편집</li>
                        <li>• 드래그로 순서 변경</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                        오른쪽 패널
                      </h4>
                      <ul className="text-gray-600 space-y-1">
                        <li>• 색상/폰트 스타일 설정</li>
                        <li>• 페이지 전체 설정</li>
                        <li>• AI 이미지/영상 생성</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* CTA */}
            <section className="text-center">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-12 text-white">
                <h2 className="text-3xl font-bold mb-4">준비되셨나요?</h2>
                <p className="text-blue-100 mb-8">
                  지금 바로 상세페이지를 만들어보세요!
                </p>
                <Link
                  href="/editor"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-600 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  에디터 시작하기
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </section>
          </>
        ) : (
          /* Step-by-step Tutorial View */
          <div className="max-w-4xl mx-auto">
            {/* Progress */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-500">
                  Step {currentStep + 1} / {steps.length}
                </span>
                <div className="flex gap-2">
                  {steps.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentStep(index)}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        index === currentStep
                          ? 'bg-blue-500'
                          : index < currentStep
                          ? 'bg-blue-200'
                          : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Current Step */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden mb-8">
              <div className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white">
                    {(() => {
                      const StepIcon = steps[currentStep].icon;
                      return <StepIcon className="w-8 h-8" />;
                    })()}
                  </div>
                  <div>
                    <span className="text-sm font-medium text-blue-600">
                      Step {steps[currentStep].id}
                    </span>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {steps[currentStep].title}
                    </h2>
                  </div>
                </div>

                <p className="text-gray-600 text-lg mb-8">
                  {steps[currentStep].description}
                </p>

                <div className="space-y-4">
                  {steps[currentStep].details.map((detail, index) => (
                    <div
                      key={index}
                      className="flex gap-4 p-4 bg-gray-50 rounded-xl"
                    >
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 mb-1">
                          {detail.instruction}
                        </p>
                        <p className="text-sm text-gray-500">
                          💡 {detail.tip}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Image placeholder */}
              <div className="bg-gray-100 p-8 border-t border-gray-200">
                <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <ImageIcon className="w-12 h-12 mx-auto mb-2" />
                    <p>스크린샷 이미지</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-colors ${
                  currentStep === 0
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <ArrowLeft className="w-5 h-5" />
                이전
              </button>

              {currentStep < steps.length - 1 ? (
                <button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  다음
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <Link
                  href="/editor"
                  className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  에디터로 시작하기
                </Link>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-100 border-t border-gray-200 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-gray-500 text-sm">
          <p>도움이 필요하시면 언제든 문의해주세요</p>
        </div>
      </footer>
    </div>
  );
}
