// src/app/layout.tsx — корневой layout: метаданные, тёмная тема (§4, §7.1)
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GPU Monitor — 4× Tesla P40",
  description:
    "Мониторинг 4× NVIDIA Tesla P40, CPU и вентиляторов AI-сервера в реальном времени",
};

export const viewport: Viewport = {
  themeColor: "#030712",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-gray-950 text-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
