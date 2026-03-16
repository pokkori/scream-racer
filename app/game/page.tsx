"use client";
import dynamic from "next/dynamic";
const ScreamGame = dynamic(() => import("@/components/ScreamGame"), { ssr: false });
export default function GamePage() { return <ScreamGame />; }
