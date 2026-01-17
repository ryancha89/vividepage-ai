import Link from 'next/link';
import { Sparkles, Zap, Palette, Video, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">VividPage AI</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/guide" className="text-gray-600 hover:text-gray-900 transition-colors">
            사용 가이드
          </Link>
          <Link href="/editor" className="text-gray-600 hover:text-gray-900 transition-colors">
            고급 에디터
          </Link>
          <Link
            href="/chat"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            시작하기
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-8 py-24 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium mb-8">
          <Sparkles className="w-4 h-4" />
          Kling AI 기반 비디오/이미지 생성
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
          AI가 만들어주는
          <br />
          <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            프로급 상세페이지
          </span>
        </h1>
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
          텍스트와 이미지를 입력하면, AI가 판매에 최적화된 레이아웃,
          <br />
          문구, 영상을 모두 자동으로 생성해드립니다.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/chat"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors text-lg"
          >
            AI로 시작하기
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/editor"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-gray-700 rounded-xl font-medium border border-gray-200 hover:border-gray-300 transition-colors text-lg"
          >
            고급 에디터 열기
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-8 py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            왜 VividPage AI인가요?
          </h2>
          <p className="text-gray-600 text-center mb-16 max-w-2xl mx-auto">
            기존 상세페이지 제작 대비 시간은 90% 줄이고, 품질은 전문가 수준으로.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Video className="w-8 h-8" />}
              title="AI 비디오 생성"
              description="텍스트만 입력하면 제품 홍보 영상을 자동으로 생성. Kling AI의 최첨단 기술을 사용합니다."
            />
            <FeatureCard
              icon={<Palette className="w-8 h-8" />}
              title="자동 디자인 밸런스"
              description="제품 이미지에서 색상을 추출하여 전체 페이지의 색감, 폰트, 레이아웃을 자동으로 조화롭게 맞춰줍니다."
            />
            <FeatureCard
              icon={<Zap className="w-8 h-8" />}
              title="스마트 프롬프트"
              description="단순한 설명을 상세페이지에 적합한 고품질 프롬프트로 자동 변환하여 최적의 결과물을 생성합니다."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-8 py-24 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            지금 바로 상세페이지를 만들어보세요
          </h2>
          <p className="text-blue-100 mb-8">
            회원가입 없이 바로 시작할 수 있습니다.
          </p>
          <Link
            href="/chat"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-600 rounded-xl font-medium hover:bg-gray-50 transition-colors text-lg"
          >
            AI로 시작하기
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 py-12 border-t border-gray-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-gray-900">VividPage AI</span>
          </div>
          <p className="text-gray-500 text-sm">
            2024 VividPage AI. Powered by Kling AI.
          </p>
        </div>
      </footer>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white p-8 rounded-2xl border border-gray-100 hover:border-blue-100 hover:shadow-lg transition-all">
      <div className="w-16 h-16 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}
