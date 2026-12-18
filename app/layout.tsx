import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SocialBoost AI — Creator Command Centre",
  description: "Create, optimize and organize social content from one workspace.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "SocialBoost AI" }
};
export const viewport: Viewport = { themeColor: "#090d19", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<script src="/sw-register.js" defer /></body></html>;
}