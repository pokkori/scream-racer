import Link from "next/link";
import Script from "next/script";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "スクリームレーサー",
    description: "マイクに叫んでアクセル全開！声の大きさでスピードをコントロールするレーシングゲーム。",
    url: "https://scream-racer.vercel.app",
    applicationCategory: "Game",
    inLanguage: "ja",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "JPY",
    },
  };

  return (
    <>
      <Script
        id="json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div
        className="min-h-dvh flex flex-col items-center justify-center px-4 py-12"
        style={{ background: "linear-gradient(160deg, #0a0a0a, #0a0020, #0a0a0a)" }}
      >
        <div className="text-center mb-8">
          <div
            aria-hidden="true"
            className="text-8xl mb-4"
            style={{ filter: "drop-shadow(0 0 20px rgba(239,68,68,0.6))" }}
          >
            🏎️
          </div>
          <h1
            className="text-4xl font-black mb-2"
            style={{ color: "#ef4444", textShadow: "0 0 20px rgba(239,68,68,0.4)" }}
          >
            スクリームレーサー
          </h1>
          <p className="text-lg text-red-300 font-bold mb-1">叫んでアクセル全開！</p>
          <p className="text-sm text-red-600">声の大きさ = スピード。コーナーでは静かに</p>
        </div>

        <Link
          href="/game"
          className="inline-block px-14 py-4 rounded-2xl text-xl font-black mb-10 transition-all active:scale-95"
          style={{
            background: "linear-gradient(135deg, #ef4444, #991b1b)",
            boxShadow: "0 0 30px rgba(239,68,68,0.5)",
            color: "#fff",
            minHeight: "56px",
            lineHeight: "28px",
          }}
          aria-label="ゲームを開始する - スクリームレーサー"
        >
          今すぐレース
        </Link>

        <div className="w-full max-w-sm space-y-3 text-sm">
          {[
            { icon: "MIC", title: "叫ぶ = アクセル", desc: "声が大きいほどスピードアップ" },
            { icon: "SH", title: "静寂 = ブレーキ", desc: "コーナーでは声を抑えてスロー" },
            { icon: "LAP", title: "3ラップ完走", desc: "できるだけ速く3周を走りきれ" },
            { icon: "REC", title: "ベストタイム記録", desc: "自己記録を更新してXでシェア！" },
          ].map((item) => (
            <div
              key={item.title}
              className="flex gap-3 items-center p-3 rounded-xl"
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
              }}
            >
              <span
                aria-hidden="true"
                className="text-xs font-black rounded px-1"
                style={{
                  background: "rgba(239,68,68,0.3)",
                  color: "#ef4444",
                  minWidth: "32px",
                  textAlign: "center",
                }}
              >
                {item.icon}
              </span>
              <div>
                <div className="font-bold text-red-200">{item.title}</div>
                <div className="text-xs text-red-500">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <p className="text-red-700 text-xs mt-6" role="note">
          注意: このゲームは大声を出します。夜間のプレイにはご注意ください。
        </p>
      </div>
    </>
  );
}
