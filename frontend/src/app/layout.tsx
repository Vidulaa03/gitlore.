import type { Metadata } from "next";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/archivo-black/400.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "GitWrapped — Your commits have a story. We tell it.",
  description:
    "Transform your GitHub activity into an interactive, playful, Spotify-Wrapped-inspired annual developer recap, mini-games, achievements, and shareable developer card.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F5F1E8] text-[#151515] antialiased">
        {children}
      </body>
    </html>
  );
}
