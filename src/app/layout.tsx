import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import "@fontsource-variable/jetbrains-mono";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AtlasQR — One Scan. Discover a Country.",
    template: "%s | AtlasQR",
  },
  description:
    "Browse 197 countries around the world, generate scannable QR codes in PNG or SVG, and open interactive digital country profiles featuring accurate vector maps, flags, demographics, and cultural facts.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('atlasqr-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-sky-500/20 selection:text-sky-900 dark:selection:text-sky-100">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
