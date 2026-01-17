import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VividPage AI - AI 커머스 상세페이지 자동 생성',
  description:
    'AI가 만들어주는 고품질 커머스 상세페이지. 텍스트와 이미지를 입력하면 판매에 최적화된 레이아웃, 문구, 영상을 자동으로 생성합니다.',
  keywords: ['상세페이지', 'AI', '커머스', '이미지 생성', '비디오 생성', 'Kling AI'],
  openGraph: {
    title: 'VividPage AI',
    description: 'AI 커머스 상세페이지 자동 생성 도구',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
