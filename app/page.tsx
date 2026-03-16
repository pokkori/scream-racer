import Link from "next/link";
export default function HomePage() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-12"
      style={{ background: "linear-gradient(160deg, #0a0a0a, #0a0020, #0a0a0a)" }}>
      <div className="text-center mb-8">
        <div className="text-8xl mb-4" style={{ filter: "drop-shadow(0 0 20px rgba(239,68,68,0.6))" }}>🏎️</div>
        <h1 className="text-4xl font-black mb-2" style={{ color: "#ef4444", textShadow: "0 0 20px rgba(239,68,68,0.4)" }}>
          Scream Racer
        </h1>
        <p className="text-lg text-red-300 font-bold mb-1">Your voice IS the accelerator!</p>
        <p className="text-sm text-red-600">Scream to go fast — stay quiet on corners</p>
      </div>
      <Link href="/game"
        className="inline-block px-14 py-4 rounded-2xl text-xl font-black mb-10 transition-all active:scale-95"
        style={{ background: "linear-gradient(135deg, #ef4444, #991b1b)", boxShadow: "0 0 30px rgba(239,68,68,0.5)", color: "#fff" }}>
        Race Now 🏎️
      </Link>
      <div className="w-full max-w-sm space-y-3 text-sm">
        {[
          { icon: "🎤", title: "Scream = Accelerate", desc: "Louder voice = faster car" },
          { icon: "🔇", title: "Silence = Brake", desc: "Stay quiet to slow down on corners" },
          { icon: "💨", title: "3 Laps to finish", desc: "Complete 3 laps as fast as possible" },
          { icon: "📤", title: "Share your time", desc: "Challenge friends with your best lap time!" },
        ].map((item, i) => (
          <div key={i} className="flex gap-3 items-center p-3 rounded-xl"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <span className="text-2xl">{item.icon}</span>
            <div>
              <div className="font-bold text-red-200">{item.title}</div>
              <div className="text-xs text-red-500">{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="text-red-700 text-xs mt-6">⚠️ Warning: This game is LOUD. Don&apos;t play at night!</p>
    </div>
  );
}
