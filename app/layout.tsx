import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "🏎️ Scream Racer | Scream to accelerate!",
  description: "Your voice IS the accelerator! Scream to go fast, stay quiet on corners. How fast can you lap?",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
