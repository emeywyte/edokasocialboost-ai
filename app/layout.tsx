import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "SocialBoost AI — Organic Social Growth",
  description: "Plan, optimise and improve your social media content with practical organic growth tools."
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}