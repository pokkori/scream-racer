import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://scream-racer.vercel.app"),
  title: "スクリームレーサー - 叫んでアクセル！声で操るレーシングゲーム",
  description: "マイクに叫んでアクセル全開！声の大きさでスピードをコントロールする超ユニークなレーシングゲーム。3周のタイムを競え。無料・ブラウザで即プレイ。",
  keywords: ["スクリームレーサー", "声ゲーム", "レーシングゲーム", "マイクゲーム", "叫ぶゲーム", "ブラウザゲーム", "無料ゲーム"],
  openGraph: {
    title: "スクリームレーサー - 叫んでアクセル！",
    description: "声の大きさでスピードをコントロール！3周のタイムを競うユニークなレーシングゲーム。",
    url: "https://scream-racer.vercel.app",
    siteName: "スクリームレーサー",
    images: [
      {
        url: "https://scream-racer.vercel.app/opengraph-image",
        width: 1200,
        height: 630,
        alt: "スクリームレーサー - 叫んでアクセル！声で操るレーシングゲーム",
      },
    ],
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "スクリームレーサー - 叫んでアクセル！",
    description: "声の大きさでスピードをコントロール！3周のタイムを競うユニークなレーシングゲーム。",
    images: ["https://scream-racer.vercel.app/opengraph-image"],
  },
};

const _faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "このゲームは無料で遊べますか？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "はい、基本プレイは完全無料でお楽しみいただけます。ブラウザから即座にプレイ開始できます。"
      }
    },
    {
      "@type": "Question",
      "name": "スマートフォンでも遊べますか？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "はい、スマートフォン・タブレット・PCすべてに対応しています。ブラウザからそのままプレイできます。"
      }
    },
    {
      "@type": "Question",
      "name": "アプリのダウンロードは必要ですか？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "ダウンロード不要です。ブラウザを開いてアクセスするだけですぐに遊べます。"
      }
    }
  ]
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(_faqLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
