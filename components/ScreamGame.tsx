"use client";
import { useEffect, useRef, useState, useCallback } from "react";

const CANVAS_W = 360;
const CANVAS_H = 560;
const TOTAL_LAPS = 3;
const MAX_SPEED = 280;
const TURN_RATE = 2.8;
const FRICTION = 0.92;
const SLIP_THRESHOLD = 0.6;

const CX = CANVAS_W / 2;
const CY = CANVAS_H / 2;
const OUTER_RX = 150, OUTER_RY = 220;
const INNER_RX = 80, INNER_RY = 140;
const START_X = CX + OUTER_RX * 0.7;
const START_Y = CY;

interface CarState {
  x: number; y: number; angle: number; speed: number; laps: number; slip: boolean;
}

function isOnTrack(x: number, y: number): boolean {
  const dx = x - CX; const dy = y - CY;
  const outerCheck = (dx * dx) / (OUTER_RX * OUTER_RX) + (dy * dy) / (OUTER_RY * OUTER_RY);
  const innerCheck = (dx * dx) / (INNER_RX * INNER_RX) + (dy * dy) / (INNER_RY * INNER_RY);
  return outerCheck <= 1 && innerCheck >= 1;
}

function drawTrack(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.beginPath();
  ctx.ellipse(CX, CY, OUTER_RX, OUTER_RY, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#2d2d2d";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(CX, CY, INNER_RX, INNER_RY, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#1a3a1a";
  ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.ellipse(CX, CY, OUTER_RX, OUTER_RY, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(CX, CY, INNER_RX, INNER_RY, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(START_X - 5, START_Y - 25); ctx.lineTo(START_X + 10, START_Y - 25);
  ctx.moveTo(START_X - 5, START_Y + 25); ctx.lineTo(START_X + 10, START_Y + 25);
  ctx.moveTo(START_X + 2, START_Y - 25); ctx.lineTo(START_X + 2, START_Y + 25);
  ctx.stroke();
}

function drawCar(ctx: CanvasRenderingContext2D, car: CarState) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  ctx.fillStyle = car.slip ? "#ff6600" : "#ef4444";
  ctx.shadowColor = car.slip ? "#ff6600" : "#ef4444";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.roundRect(-8, -14, 16, 28, 3);
  ctx.fill();
  ctx.fillStyle = "#87ceeb";
  ctx.fillRect(-5, -8, 10, 8);
  ctx.shadowBlur = 0;
  ctx.restore();
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function ScreamGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const rafRef = useRef<number>(0);
  const carRef = useRef<CarState>({ x: START_X, y: START_Y, angle: -Math.PI / 2, speed: 0, laps: 0, slip: false });
  const lastTimeRef = useRef<number>(0);
  const raceStartRef = useRef<number>(0);
  const passedStartRef = useRef<boolean>(false);
  const finishedRef = useRef<boolean>(false);

  const [phase, setPhase] = useState<"idle" | "playing" | "result">("idle");
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(0);
  const [laps, setLaps] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [finalTime, setFinalTime] = useState(0);
  const [bestTime, setBestTime] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [playCount, setPlayCount] = useState(0);

  useEffect(() => {
    const bt = localStorage.getItem("scream_racer_best");
    if (bt) setBestTime(parseFloat(bt));

    // ストリーク計算
    const todayKey = getTodayKey();
    const lastPlayDate = localStorage.getItem("scream_racer_last_play_date");
    const storedStreak = parseInt(localStorage.getItem("scream_racer_streak") || "0", 10);
    const storedCount = parseInt(localStorage.getItem("scream_racer_play_count") || "0", 10);
    setPlayCount(storedCount);

    if (lastPlayDate === todayKey) {
      setStreak(storedStreak);
    } else if (lastPlayDate) {
      // 昨日プレイしていたか確認
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
      if (lastPlayDate === yesterdayKey) {
        setStreak(storedStreak);
      } else {
        setStreak(0);
        localStorage.setItem("scream_racer_streak", "0");
      }
    } else {
      setStreak(0);
    }
  }, []);

  const getMicVolume = useCallback((): number => {
    const analyser = analyserRef.current;
    const dataArray = dataArrayRef.current;
    if (!analyser || !dataArray) return 0;
    analyser.getByteFrequencyData(dataArray);
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
    return (sum / dataArray.length) / 255;
  }, []);

  const startGame = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    } catch {
      setError("マイクへのアクセスが必要です。マイクを許可してからもう一度お試しください。");
      return;
    }
    carRef.current = { x: START_X, y: START_Y, angle: -Math.PI / 2, speed: 0, laps: 0, slip: false };
    lastTimeRef.current = performance.now();
    raceStartRef.current = performance.now();
    passedStartRef.current = true;
    finishedRef.current = false;
    setLaps(0); setElapsed(0); setFinalTime(0);
    setPhase("playing");
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctxMaybe = canvas.getContext("2d"); if (!ctxMaybe) return;
    const ctx: CanvasRenderingContext2D = ctxMaybe;

    function loop(now: number) {
      if (finishedRef.current) return;
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;
      const vol = getMicVolume();
      setVolume(vol);
      const car = carRef.current;
      const onTrack = isOnTrack(car.x, car.y);
      car.slip = !onTrack;
      const dx = CX - car.x; const dy = CY - car.y;
      const angleToCenter = Math.atan2(dy, dx);
      const tangentAngle = angleToCenter + Math.PI / 2;
      let angleDiff = tangentAngle - car.angle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      car.angle += angleDiff * TURN_RATE * dt;
      const targetSpeed = vol * MAX_SPEED * (car.slip ? 0.4 : 1);
      car.speed = car.speed * FRICTION + targetSpeed * (1 - FRICTION);
      car.x += Math.cos(car.angle) * car.speed * dt;
      car.y += Math.sin(car.angle) * car.speed * dt;
      const nearStart = Math.abs(car.x - START_X) < 20 && Math.abs(car.y - START_Y) < 30;
      if (!nearStart) {
        passedStartRef.current = false;
      } else if (!passedStartRef.current) {
        passedStartRef.current = true;
        car.laps++;
        setLaps(car.laps);
        if (car.laps >= TOTAL_LAPS) {
          finishedRef.current = true;
          const total = (now - raceStartRef.current) / 1000;
          setFinalTime(total);
          setBestTime(prev => {
            const newBest = prev === null || total < prev ? total : prev;
            localStorage.setItem("scream_racer_best", String(newBest));
            return newBest;
          });
          // ストリーク更新
          const todayKey = getTodayKey();
          const lastPlayDate = localStorage.getItem("scream_racer_last_play_date");
          const storedStreak = parseInt(localStorage.getItem("scream_racer_streak") || "0", 10);
          let newStreak = storedStreak;
          if (lastPlayDate !== todayKey) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
            newStreak = lastPlayDate === yesterdayKey ? storedStreak + 1 : 1;
            localStorage.setItem("scream_racer_streak", String(newStreak));
            localStorage.setItem("scream_racer_last_play_date", todayKey);
            setStreak(newStreak);
          }
          // プレイ回数更新
          const newCount = parseInt(localStorage.getItem("scream_racer_play_count") || "0", 10) + 1;
          localStorage.setItem("scream_racer_play_count", String(newCount));
          setPlayCount(newCount);
          cancelAnimationFrame(rafRef.current);
          setPhase("result");
          return;
        }
      }
      const currentElapsed = (now - raceStartRef.current) / 1000;
      setElapsed(currentElapsed);
      drawTrack(ctx);
      ctx.fillStyle = vol > SLIP_THRESHOLD ? "#ef4444" : "#22c55e";
      ctx.fillRect(10, CANVAS_H - 20, (CANVAS_W - 20) * vol, 10);
      ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 1;
      ctx.strokeRect(10, CANVAS_H - 20, CANVAS_W - 20, 10);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(10 + (CANVAS_W - 20) * SLIP_THRESHOLD, CANVAS_H - 24, 2, 18);
      drawCar(ctx, car);
      ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillRect(0, 0, CANVAS_W, 44);
      ctx.fillStyle = "#ef4444"; ctx.font = "bold 14px system-ui"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText("ラップ " + String(Math.min(car.laps + 1, TOTAL_LAPS)) + "/" + String(TOTAL_LAPS), 12, 22);
      ctx.textAlign = "right";
      ctx.fillText(currentElapsed.toFixed(1) + "秒", CANVAS_W - 12, 22);
      if (car.slip) {
        ctx.fillStyle = "rgba(255,102,0,0.3)"; ctx.fillRect(0, 44, CANVAS_W, CANVAS_H - 44);
        ctx.fillStyle = "#ff6600"; ctx.font = "bold 24px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("スリップ!", CANVAS_W / 2, CANVAS_H / 2);
      }
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, getMicVolume]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = (s % 60).toFixed(2).padStart(5, "0");
    return m + ":" + sec;
  };

  const shareText = `スクリームレーサー!\n3ラップを${formatTime(finalTime)}で完走!\n君は勝てる?\n#スクリームレーサー #声ゲーム`;
  const shareUrl = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(shareText) + "&url=" + encodeURIComponent("https://scream-racer.vercel.app");

  if (phase === "result") {
    const isNewBest = bestTime !== null && Math.abs(finalTime - bestTime) < 0.001;
    return (
      <div
        className="min-h-dvh flex items-center justify-center px-4"
        style={{ background: "linear-gradient(160deg, #0a0a0a, #0a0020)" }}
      >
        <div
          className="w-full max-w-sm rounded-2xl p-6 text-center"
          style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.4)" }}
          role="region"
          aria-label="レース結果"
        >
          <div aria-hidden="true" className="text-5xl mb-2">
            <svg className="w-12 h-12 mx-auto" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect x="4" y="12" width="40" height="24" rx="4" fill="#1a1a1a" stroke="#ef4444" strokeWidth="2"/>
              <rect x="4" y="12" width="10" height="8" fill="#fff"/>
              <rect x="14" y="12" width="10" height="8" fill="#1a1a1a"/>
              <rect x="24" y="12" width="10" height="8" fill="#fff"/>
              <rect x="34" y="12" width="10" height="8" fill="#1a1a1a"/>
              <rect x="4" y="20" width="10" height="8" fill="#1a1a1a"/>
              <rect x="14" y="20" width="10" height="8" fill="#fff"/>
              <rect x="24" y="20" width="10" height="8" fill="#1a1a1a"/>
              <rect x="34" y="20" width="10" height="8" fill="#fff"/>
            </svg>
          </div>
          <h2 className="text-2xl font-black mb-1" style={{ color: "#ef4444" }}>レース完走！</h2>
          <div className="text-4xl font-black mb-2 text-white" aria-label={`タイム: ${formatTime(finalTime)}`}>
            {formatTime(finalTime)}
          </div>
          {isNewBest && (
            <div className="text-yellow-400 font-bold mb-2" role="status" aria-live="polite">
              NEW BEST TIME!
            </div>
          )}
          {bestTime !== null && !isNewBest && (
            <div className="text-red-400 text-sm mb-2">
              ベスト: {formatTime(bestTime)}
            </div>
          )}
          {streak > 0 && (
            <div
              className="text-orange-400 text-sm mb-3 font-bold"
              role="status"
              aria-label={`${streak}日連続プレイ中`}
            >
              {streak}日連続プレイ中 / 通算{playCount}回
            </div>
          )}
          <div className="space-y-2">
            <button
              onClick={startGame}
              className="w-full py-3 rounded-xl font-black text-white"
              style={{
                background: "linear-gradient(135deg, #ef4444, #991b1b)",
                minHeight: "48px",
              }}
              aria-label="もう一度レースを開始する"
            >
              もう一度レース
            </button>
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-xl font-bold text-white"
              style={{
                background: "#1a1a1a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                minHeight: "48px",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
              aria-label="Xにタイムをシェアする"
            >
              <svg viewBox="0 0 24 24" style={{ width: "16px", height: "16px", fill: "currentColor" }} aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              タイムをシェア
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-dvh flex flex-col items-center"
      style={{ background: "linear-gradient(160deg, #0a0a0a, #0a0020)" }}
    >
      <div className="w-full max-w-sm px-3 py-2 flex items-center justify-between">
        <a
          href="/"
          className="text-red-600 text-sm"
          aria-label="トップページへ戻る"
          style={{ minHeight: "44px", display: "flex", alignItems: "center" }}
        >
          &larr; 戻る
        </a>
        <span className="font-black text-base" style={{ color: "#ef4444" }}>
          スクリームレーサー
        </span>
        {streak > 0 ? (
          <span
            className="text-xs text-orange-400 font-bold"
            aria-label={`${streak}日連続プレイ中`}
          >
            {streak}日
          </span>
        ) : (
          <div aria-hidden="true" />
        )}
      </div>

      <div className="relative w-full max-w-sm">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="w-full rounded-2xl"
          style={{ background: "#0a0a0a" }}
          aria-label="レーストラック - 声でスピードをコントロールしてください"
          role="img"
        />
        {phase === "idle" && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl"
            style={{ background: "rgba(0,0,0,0.85)" }}
            role="dialog"
            aria-label="ゲームスタート画面"
          >
            <div aria-hidden="true" className="text-6xl mb-3">
              <svg className="w-16 h-16 mx-auto" viewBox="0 0 64 40" fill="none" aria-hidden="true">
                <rect x="4" y="16" width="56" height="18" rx="6" fill="#ef4444"/>
                <rect x="14" y="8" width="28" height="14" rx="4" fill="#dc2626"/>
                <circle cx="16" cy="36" r="6" fill="#1a1a1a" stroke="#ef4444" strokeWidth="2"/>
                <circle cx="48" cy="36" r="6" fill="#1a1a1a" stroke="#ef4444" strokeWidth="2"/>
                <rect x="18" y="10" width="10" height="8" rx="2" fill="#93c5fd" opacity="0.7"/>
                <rect x="30" y="10" width="10" height="8" rx="2" fill="#93c5fd" opacity="0.7"/>
              </svg>
            </div>
            <h2 className="text-2xl font-black mb-2" style={{ color: "#ef4444" }}>スクリームレーサー</h2>
            {error && (
              <p className="text-red-400 text-sm text-center px-4 mb-3" role="alert" aria-live="assertive">
                {error}
              </p>
            )}
            {bestTime !== null && (
              <p className="text-red-400 text-sm mb-1" aria-label={`ベストタイム: ${formatTime(bestTime)}`}>
                ベスト: {formatTime(bestTime)}
              </p>
            )}
            {streak > 0 && (
              <p className="text-orange-400 text-xs mb-3" aria-label={`${streak}日連続プレイ中`}>
                {streak}日連続プレイ中
              </p>
            )}
            <p className="text-gray-400 text-sm text-center px-6 mb-6">
              マイクに叫んでアクセル全開！
            </p>
            <button
              onClick={startGame}
              className="px-10 py-3 rounded-xl font-black text-white text-lg"
              style={{
                background: "linear-gradient(135deg, #ef4444, #991b1b)",
                boxShadow: "0 0 20px rgba(239,68,68,0.4)",
                minHeight: "52px",
              }}
              aria-label="レースを開始する（マイクアクセスが必要です）"
            >
              エンジン始動
            </button>
          </div>
        )}
      </div>

      {phase === "playing" && (
        <div className="w-full max-w-sm px-3 mt-2" role="status" aria-live="polite" aria-label={`ラップ ${Math.min(laps + 1, TOTAL_LAPS)} / ${TOTAL_LAPS} 経過時間 ${elapsed.toFixed(1)}秒`}>
          <div className="flex items-center gap-2">
            <span className="text-xs text-red-500" aria-hidden="true">音量</span>
            <div
              className="flex-1 h-2 rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.1)" }}
              role="progressbar"
              aria-label={`音量レベル: ${Math.round(volume * 100)}%`}
              aria-valuenow={Math.round(volume * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full transition-all duration-75"
                style={{
                  width: (volume * 100) + "%",
                  background: volume > SLIP_THRESHOLD ? "#ef4444" : "#22c55e",
                }}
              />
            </div>
            <span className="text-xs text-red-400" aria-hidden="true">{Math.round(volume * 100)}%</span>
          </div>
          <p className="text-center text-xs text-red-700 mt-1" aria-hidden="true">
            {volume > SLIP_THRESHOLD ? "コーナーでは声を抑えて！" : volume > 0.3 ? "GO GO GO!" : "叫べ！"}
          </p>
          <p className="text-center text-xs text-gray-600 mt-1" aria-hidden="true">
            ラップ {Math.min(laps + 1, TOTAL_LAPS)}/{TOTAL_LAPS} &mdash; {elapsed.toFixed(1)}秒
          </p>
        </div>
      )}
    </div>
  );
}
