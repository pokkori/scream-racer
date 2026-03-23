import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #0a0a0a 0%, #0a0020 50%, #1a0000 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* 上部ゴールドバー */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background: "linear-gradient(90deg, #ef4444, #ff6600, #ef4444)",
          }}
        />
        {/* タイトル */}
        <div
          style={{
            fontSize: 96,
            fontWeight: 900,
            color: "#ef4444",
            textShadow: "0 0 40px rgba(239,68,68,0.8)",
            letterSpacing: "-2px",
            marginBottom: 16,
            display: "flex",
          }}
        >
          SCREAM RACER
        </div>
        {/* 日本語サブタイトル */}
        <div
          style={{
            fontSize: 44,
            fontWeight: 700,
            color: "#ffffff",
            marginBottom: 32,
            display: "flex",
          }}
        >
          叫んでアクセル！声で操るレーシングゲーム
        </div>
        {/* 特徴バッジ行 */}
        <div
          style={{
            display: "flex",
            gap: 24,
            marginBottom: 40,
          }}
        >
          {["マイクで操作", "3ラップタイム計測", "ベストタイム記録"].map((label) => (
            <div
              key={label}
              style={{
                background: "rgba(239,68,68,0.15)",
                border: "2px solid rgba(239,68,68,0.5)",
                borderRadius: 12,
                padding: "10px 24px",
                color: "#fca5a5",
                fontSize: 28,
                fontWeight: 600,
                display: "flex",
              }}
            >
              {label}
            </div>
          ))}
        </div>
        {/* URL */}
        <div
          style={{
            position: "absolute",
            bottom: 32,
            color: "rgba(255,255,255,0.4)",
            fontSize: 24,
            display: "flex",
          }}
        >
          scream-racer.vercel.app
        </div>
      </div>
    ),
    { ...size }
  );
}
